// Menampilkan login, daftar akun mahasiswa, serta akses demo.
import { useState, type FormEvent } from "react";
import { ArrowLeft, CodeXml, LogIn, UserPlus } from "lucide-react";
import { saveToken, send } from "../api/client";
import type { User } from "../types";

type Props = { onLogin: (user: User) => void; onBack: () => void; error: string; setError: (message: string) => void };
export function AuthScreen({ onLogin, onBack, error, setError }: Props) {
  const [register, setRegister] = useState(false), [busy, setBusy] = useState(false);
  async function login(email: string, password: string, isRegister=register, name="") {
    setBusy(true); setError("");
    try { const data = await send<{token:string;user:User}>(isRegister?"/auth/register":"/auth/login",{name,email,password}); saveToken(data.token); onLogin(data.user); }
    catch (e) { setError(e instanceof Error?e.message:"Login gagal."); }
    finally { setBusy(false); }
  }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form=new FormData(event.currentTarget); void login(String(form.get("email")),String(form.get("password")),register,String(form.get("name")||"")); }
  return <main className="auth-page"><section className="auth-card"><button className="auth-back" type="button" onClick={onBack}><ArrowLeft size={16}/> Kembali ke beranda</button><div className="auth-brand"><span className="brand-icon"><CodeXml/></span><b>CodeMentor AI</b></div><p className="eyebrow">BELAJAR PEMROGRAMAN DENGAN AI LOKAL</p><h1>{register?"Buat akun baru":"Selamat datang kembali"}</h1><p className="muted">Tutor lokal dengan referensi materi yang bisa diperiksa.</p><div className="auth-tabs"><button type="button" className={!register?"selected":""} onClick={()=>{setRegister(false);setError("")}}>Login</button><button type="button" className={register?"selected":""} onClick={()=>{setRegister(true);setError("")}}>Daftar</button></div><form onSubmit={submit} className="form-stack">{register&&<label>Nama lengkap<input id="name" name="name" required minLength={2} placeholder="Nama Anda"/></label>}<label>Email<input name="email" type="email" required placeholder="nama@kampus.ac.id"/></label><label>Kata sandi<input name="password" type="password" required minLength={6} placeholder="Minimal 6 karakter"/></label><button className="primary-button" disabled={busy}>{register?<UserPlus size={18}/>:<LogIn size={18}/>} {busy?"Memproses…":register?"Buat akun":"Login"}</button>{error&&<p className="error-text">{error}</p>}</form></section></main>;
}
