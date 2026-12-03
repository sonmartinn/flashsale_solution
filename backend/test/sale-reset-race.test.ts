import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { setImmediate } from "node:timers/promises";
import type { Redis } from "ioredis";
import jwt from "jsonwebtoken";
import { buyersKey, stockKey } from "../src/config/redis.js";
import { FlashSale, Order, StockMovement, SALE_MODES, type SaleMode } from "../src/models/index.js";
import { startApp, testConfig, TEST_JWT_SECRET } from "./helpers.js";

const SALE = "abcdef0123456789abcdef01";
const OTHER_SALE = "abcdef0123456789abcdef02";
const MIXED_SALE = "AbCdEf0123456789AbCdEf01";
const USERS = ["a".repeat(24), "b".repeat(24), "c".repeat(24)] as const;
const TOTAL_QTY = 100;

function signal() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => { resolve = done; });
  return { promise, resolve };
}

/** Giữ thao tác tại một mốc do test kiểm soát, không đợi theo thời gian. */
function pauseAt(t: TestContext) {
  const entered = signal();
  const resume = signal();
  t.after(() => resume.resolve());
  return {
    entered: entered.promise,
    release: () => resume.resolve(),
    async wait() {
      entered.resolve();
      await resume.promise;
    },
  };
}

async function fixture(t: TestContext, hooks: {
  beforeCacheRead?: () => Promise<void>;
  beforeOrder?: (userId: string) => Promise<void>;
  beforeRefund?: () => Promise<void>;
  beforeCompensationJournal?: () => Promise<void>;
  beforeResetJournal?: () => Promise<void>;
} = {}) {
  const newSale = () => ({
    productId: "d".repeat(24),
    salePrice: 50,
    totalQty: TOTAL_QTY,
    remainingQty: TOTAL_QTY,
    status: "active",
    startAt: new Date(0),
    endAt: new Date("9999-01-01T00:00:00.000Z"),
    mode: "v1",
  });
  const state = newSale();
  const sales = new Map([[SALE, state], [OTHER_SALE, newSale()]]);
  const orders = new Map<string, string[]>([[SALE, []], [OTHER_SALE, []]]);
  const redisStock = new Map([[stockKey(SALE), TOTAL_QTY], [stockKey(OTHER_SALE), TOTAL_QTY]]);
  const redisBuyers = new Map([[buyersKey(SALE), new Set<string>()], [buyersKey(OTHER_SALE), new Set<string>()]]);
  const movements: string[] = [];
  let resetWrites = 0;

  t.mock.method(FlashSale, "findById", (id: string, projection: { productId?: 1 }) => ({
    lean: async () => {
      if (id === SALE && projection.productId === 1) await hooks.beforeCacheRead?.();
      return sales.get(id) ?? null;
    },
  }));
  t.mock.method(FlashSale, "findOne", ({ _id }: { _id: string }) => ({
    lean: async () => ({ remainingQty: sales.get(_id)!.remainingQty }),
  }));
  t.mock.method(FlashSale, "findOneAndUpdate", (
    { _id, remainingQty }: { _id: string; remainingQty: { $gte: number } },
    { $inc }: { $inc: { remainingQty: number } },
  ) => {
    const sale = sales.get(_id)!;
    if (sale.remainingQty < remainingQty.$gte) return null;
    sale.remainingQty += $inc.remainingQty;
    return { _id };
  });
  t.mock.method(FlashSale, "updateOne", async (
    { _id }: { _id: string },
    update: { $set?: Partial<typeof state>; $inc?: { remainingQty: number } },
  ) => {
    const sale = sales.get(_id)!;
    if (update.$set !== undefined) {
      Object.assign(sale, update.$set);
      if (_id === SALE) resetWrites++;
    }
    if (update.$inc !== undefined) {
      if (update.$inc.remainingQty > 0) await hooks.beforeRefund?.();
      sale.remainingQty += update.$inc.remainingQty;
    }
  });
  t.mock.method(Order, "create", async (input: { userId: string; saleId: string }) => {
    await hooks.beforeOrder?.(input.userId);
    orders.get(input.saleId)!.push(input.userId);
    return { ...input, _id: input.userId, createdAt: new Date() };
  });
  t.mock.method(Order, "findOne", () => ({ lean: async () => null }));
  t.mock.method(Order, "deleteMany", async ({ saleId }: { saleId: string }) => { orders.get(saleId)!.length = 0; });
  t.mock.method(StockMovement, "deleteMany", async ({ saleId }: { saleId: string }) => {
    if (saleId === SALE) movements.length = 0;
  });
  t.mock.method(StockMovement, "create", async ({ saleId, reason }: { saleId: string; reason: string }) => {
    if (saleId !== SALE) return;
    if (reason === "reset") await hooks.beforeResetJournal?.();
    else await hooks.beforeCompensationJournal?.();
    movements.push(reason);
  });

  const redis = {
    async flashBuy(stock: string, buyers: string, userId: string, qty: string) {
      if (redisBuyers.get(buyers)?.has(userId)) return -1;
      const remaining = redisStock.get(stock);
      if (remaining === undefined) return -2;
      if (remaining < Number(qty)) return 0;
      redisStock.set(stock, remaining - Number(qty));
      redisBuyers.get(buyers)!.add(userId);
      return 1;
    },
    multi() {
      const commands: (() => void)[] = [];
      let refundQueued = false;
      const chain = {
        set: (key: string, qty: string) => { commands.push(() => redisStock.set(key, Number(qty))); return chain; },
        del: (key: string) => { commands.push(() => redisBuyers.get(key)!.clear()); return chain; },
        incrby: (key: string, qty: number) => {
          refundQueued = true;
          commands.push(() => redisStock.set(key, redisStock.get(key)! + qty));
          return chain;
        },
        srem: (key: string, userId: string) => {
          commands.push(() => redisBuyers.get(key)!.delete(userId));
          return chain;
        },
        exec: async () => {
          if (refundQueued) await hooks.beforeRefund?.();
          return commands.map((command) => { command(); return [null, 1]; });
        },
      };
      return chain;
    },
  } as unknown as Redis;

  const app = await startApp({ cfg: testConfig({ isTestMode: true }), redis });
  t.after(app.close);
  const adminToken = jwt.sign({ role: "admin" }, TEST_JWT_SECRET, { subject: "e".repeat(24) });
  const resetEntered = signal();
  const verify = jwt.verify;
  t.mock.method(jwt, "verify", (token: string) => {
    const payload = verify(token, TEST_JWT_SECRET, { algorithms: ["HS256"] });
    // Router gọi reset đồng bộ đến điểm await đầu tiên sau khi xác thực admin.
    resetEntered.resolve();
    return payload;
  });
  const post = (url: string, body: object, headers: Record<string, string>) =>
    fetch(`${app.baseUrl}/api${url}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
  return {
    state,
    resetEntered: resetEntered.promise,
    resetWrites: () => resetWrites,
    quantity: (mode: SaleMode) => mode === "v2" ? redisStock.get(stockKey(SALE)) : state.remainingQty,
    orders: orders.get(SALE)!,
    movements,
    buy: (mode: SaleMode, userId: string, id = SALE) => post(`/sales/${id}/buy?mode=${mode}`, { qty: 1 }, { "x-test-user": userId }),
    reset: (id = MIXED_SALE) => post(`/admin/sales/${id}/reset`, {}, { authorization: `Bearer ${adminToken}` }),
  };
}

async function assertResetConflict(response: Response): Promise<void> {
  assert.equal(response.status, 409);
  const body = await response.json() as { code: string };
  assert.equal(body.code, "SALE_RESETTING");
}

describe("sale-reset-race.test", () => {
  for (const mode of SALE_MODES) {
    it(`${mode}: chờ ghi đơn, chặn mua cùng đợt và cho mua lại sau khi xóa cache`, { timeout: 7000 }, async (t) => {
      const firstWrite = pauseAt(t);
      const secondWrite = pauseAt(t);
      const journal = pauseAt(t);
      const f = await fixture(t, {
        beforeOrder: async (userId) => {
          if (userId === USERS[0]) await firstWrite.wait();
          if (userId === USERS[1]) await secondWrite.wait();
        },
        beforeResetJournal: journal.wait,
      });
      const firstBuy = f.buy(mode, USERS[0]);
      await firstWrite.entered;
      const secondBuy = f.buy(mode, USERS[1]);
      await secondWrite.entered;
      f.state.salePrice = 60;
      const reset = f.reset();
      t.after(async () => { await Promise.allSettled([firstBuy, secondBuy, reset]); });
      await f.resetEntered;
      await assertResetConflict(await f.buy(mode, USERS[2], MIXED_SALE));
      assert.equal(f.resetWrites(), 0);
      assert.equal((await f.buy(mode, USERS[2], OTHER_SALE)).status, 201);
      await assertResetConflict(await f.reset(SALE));

      firstWrite.release();
      assert.equal((await firstBuy).status, 201);
      assert.equal(f.resetWrites(), 0, "reset còn phải chờ lượt mua thứ hai");
      secondWrite.release();
      assert.equal((await secondBuy).status, 201);
      await journal.entered;
      await assertResetConflict(await f.buy(mode, USERS[2]));
      await assertResetConflict(await f.reset(SALE));
      assert.equal((await f.reset(OTHER_SALE)).status, 200);
      journal.release();
      assert.equal((await reset).status, 200);
      assert.deepEqual(f.orders, []);
      assert.equal(f.quantity(mode), TOTAL_QTY);

      const nextBuy = await f.buy(mode, USERS[0], MIXED_SALE);
      assert.equal(nextBuy.status, 201);
      const body = await nextBuy.json() as { order: { price: number } };
      assert.equal(body.order.price, 60, "mua sau reset phải đọc phần tĩnh mới");
      assert.equal(f.quantity(mode), TOTAL_QTY - 1);
    });
  }

  for (const mode of ["v1", "v2"] as const) {
    it(`${mode}: chờ hoàn kho và nhật ký của lượt ghi đơn lỗi`, { timeout: 7000 }, async (t) => {
      const refund = pauseAt(t);
      const journal = pauseAt(t);
      t.mock.method(console, "error", () => {});
      const f = await fixture(t, {
        beforeOrder: async () => { throw new Error("Lỗi ghi đơn giả lập"); },
        beforeRefund: refund.wait,
        beforeCompensationJournal: journal.wait,
      });
      const oldBuy = f.buy(mode, USERS[0]);
      await refund.entered;
      assert.equal(f.quantity(mode), TOTAL_QTY - 1);
      const reset = f.reset();
      t.after(async () => { await Promise.allSettled([oldBuy, reset]); });
      await f.resetEntered;
      // Xả các microtask của reset giả lập trước khi mở bước hoàn kho.
      await setImmediate();
      const writesBeforeRefund = f.resetWrites();
      refund.release();
      await journal.entered;
      await setImmediate();
      const writesBeforeJournal = f.resetWrites();
      journal.release();
      const [buyResult, resetResult] = await Promise.all([oldBuy, reset]);

      assert.equal(buyResult.status, 500);
      assert.equal(resetResult.status, 200);
      assert.equal(f.quantity(mode), TOTAL_QTY);
      assert.deepEqual(f.movements, ["reset"]);
      assert.equal(writesBeforeRefund, 0);
      assert.equal(writesBeforeJournal, 0);
    });
  }

  it("reset chờ cả lượt mua còn đang đọc cache", { timeout: 7000 }, async (t) => {
    const read = pauseAt(t);
    const f = await fixture(t, { beforeCacheRead: read.wait });
    const oldBuy = f.buy("v1", USERS[0]);
    await read.entered;
    const reset = f.reset();
    t.after(async () => { await Promise.allSettled([oldBuy, reset]); });
    await f.resetEntered;
    await setImmediate();
    const writesBeforeRead = f.resetWrites();
    read.release();

    const [buyResult, resetResult] = await Promise.all([oldBuy, reset]);
    assert.equal(buyResult.status, 201);
    assert.equal(resetResult.status, 200);
    assert.equal(writesBeforeRead, 0);
    assert.deepEqual(f.orders, []);
  });

  it("reset lỗi vẫn nhả đợt sale và cho phép reset lại", { timeout: 7000 }, async (t) => {
    t.mock.method(console, "error", () => {});
    let fail = true;
    const f = await fixture(t, {
      beforeResetJournal: async () => {
        if (fail) throw new Error("Lỗi ghi nhật ký giả lập");
      },
    });
    assert.equal((await f.reset()).status, 500);
    assert.equal((await f.buy("v1", USERS[0])).status, 201);
    fail = false;
    assert.equal((await f.reset()).status, 200);
  });
});
