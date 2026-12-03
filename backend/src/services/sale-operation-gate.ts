import { HttpError } from "../utils/http-error.js";

interface SaleActivity {
  activeBuys: number;
  resetting: boolean;
  onDrained?: () => void;
}

export interface SaleOperationGate {
  beginBuy(saleId: string): () => void;
  runReset<T>(saleId: string, reset: () => Promise<T>): Promise<T>;
}

/** Dùng chung trong một app. Cả hai bên truyền saleId đã chuẩn hóa. */
export function createSaleOperationGate(): SaleOperationGate {
  const activities = new Map<string, SaleActivity>();

  function getAvailableSale(saleId: string): SaleActivity {
    let activity = activities.get(saleId);
    if (activity?.resetting) {
      throw new HttpError(409, "Đợt sale đang được đặt lại. Vui lòng thử lại sau.", "SALE_RESETTING");
    }
    if (activity === undefined) {
      activity = { activeBuys: 0, resetting: false };
      activities.set(saleId, activity);
    }
    return activity;
  }

  function beginBuy(saleId: string): () => void {
    const activity = getAvailableSale(saleId);
    activity.activeBuys++;
    return () => {
      activity.activeBuys--;
      if (activity.activeBuys > 0) return;
      if (activity.resetting) activity.onDrained?.();
      else activities.delete(saleId);
    };
  }

  async function runReset<T>(saleId: string, reset: () => Promise<T>): Promise<T> {
    const activity = getAvailableSale(saleId);
    // Chặn lượt mua mới ngay khi bắt đầu chờ các lượt cũ.
    activity.resetting = true;
    try {
      if (activity.activeBuys > 0) {
        await new Promise<void>((resolve) => { activity.onDrained = resolve; });
      }
      return await reset();
    } finally {
      activities.delete(saleId);
    }
  }

  return { beginBuy, runReset };
}
