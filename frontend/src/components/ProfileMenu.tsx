import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../auth/AuthProvider.tsx";
import { loginPath } from "../services/auth.ts";
import { useToast } from "./Toast.tsx";

const roleLabel = { admin: "Quản trị viên", user: "Khách hàng" } as const;

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words.at(-1)!] : words;
  return picked.map(word => word[0]!.toLocaleUpperCase("vi")).join("") || "?";
}

/** Nút hồ sơ trên header: chưa đăng nhập thì là link Đăng nhập, đã đăng nhập thì mở bảng thông tin tài khoản. */
export function ProfileMenu() {
  const { session, store } = useAuth();
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const toast = useToast();

  // Đổi route hoặc đổi phiên thì đóng bảng.
  useEffect(() => { setOpen(false); }, [pathname, hash, session]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  if (!session) {
    return <Link className="nav__link profile-login" to={loginPath(pathname + hash)}>Đăng nhập</Link>;
  }

  const { user } = session;
  return <div ref={box} className={open ? "profile is-open" : "profile"}>
    <button ref={button} type="button" className="profile__trigger" aria-expanded={open} aria-controls={panelId}
      aria-label={`Tài khoản: ${user.name}`} onClick={() => setOpen(value => !value)}>
      <span className="profile__avatar" aria-hidden="true">{initials(user.name)}</span>
      <span className="profile__name" aria-hidden="true">{user.name}</span>
      <svg className="profile__chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
    <div id={panelId} className="profile__panel" hidden={!open}>
      <div className="profile__head">
        <span className="profile__avatar profile__avatar--lg" aria-hidden="true">{initials(user.name)}</span>
        <div className="profile__who">
          <p className="profile__fullname">{user.name}</p>
          <p className="profile__email">{user.email}</p>
          <span className={`profile__role profile__role--${user.role}`}>{roleLabel[user.role]}</span>
        </div>
      </div>
      <ul className="profile__links">
        <li><Link to="/orders" aria-current={pathname === "/orders" ? "page" : undefined}>Đơn của tôi</Link></li>
        {user.role === "admin" && <li><Link to="/admin" aria-current={pathname === "/admin" ? "page" : undefined}>Theo dõi đợt sale</Link></li>}
      </ul>
      <button type="button" className="profile__signout" onClick={() => { store.logout(); toast("Đã đăng xuất.", "info"); }}>Đăng xuất</button>
    </div>
  </div>;
}
