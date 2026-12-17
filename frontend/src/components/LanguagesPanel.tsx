// Menampilkan kartu bahasa, ciri sintaks, dan pilihan konteks tutor.
import { useState, type CSSProperties } from "react";
import { Braces } from "lucide-react";

type LanguageStyle = CSSProperties & { "--language-tone": string };

const languages=[
  {name:"Python",tone:"#178448",focus:"Sintaks ringkas, otomasi, data, dan backend.",code:"def sapa(nama):\n    return f\"Halo, {nama}!\"\n\nprint(sapa(\"Mahasiswa\"))"},
  {name:"Java",tone:"#c85517",focus:"Pemrograman objek dan aplikasi skala besar.",code:"class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Halo!\");\n  }\n}"},
  {name:"C++",tone:"#1675aa",focus:"Struktur data, algoritma, dan sistem.",code:"#include <iostream>\nint main() {\n  std::cout << \"Halo!\";\n  return 0;\n}"},
  {name:"JavaScript",tone:"#927000",focus:"Interaksi web, frontend, dan Node.js.",code:"const sapa = nama => `Halo, ${nama}!`;\nconsole.log(sapa(\"Mahasiswa\"));"},
  {name:"C#",tone:"#7140a0",focus:".NET, aplikasi desktop, game, dan backend.",code:"using System;\nConsole.WriteLine(\"Halo, Mahasiswa!\");"},
  {name:"TypeScript",tone:"#2868aa",focus:"JavaScript dengan tipe untuk aplikasi besar.",code:"const sapa = (nama: string): string => {\n  return `Halo, ${nama}!`;\n};"},
  {name:"PHP",tone:"#5653a4",focus:"Aplikasi web dan layanan sisi server.",code:"<?php\n$nama = 'Mahasiswa';\necho \"Halo, $nama!\";\n?>"},
  {name:"Go",tone:"#167f88",focus:"Backend ringan dan pemrograman konkuren.",code:"package main\nimport \"fmt\"\nfunc main() {\n  fmt.Println(\"Halo!\")\n}"}
];
export function LanguagesPanel(){
  const [active,setActive]=useState(localStorage.getItem("cm_language")||"Python");
  const current=languages.find(language=>language.name===active)||languages[0];
  function choose(name:string){setActive(name);localStorage.setItem("cm_language",name);window.dispatchEvent(new Event("codementor-language"));}
  return <section className="language-page"><div className="panel-heading"><div><p className="eyebrow">PILIH RUANG BELAJAR</p><h2>Bahasa dengan gaya masing-masing</h2><p className="muted">Pilihan ini mengatur bahasa contoh yang diprioritaskan tutor. Bisa diganti kapan saja.</p></div><span className="badge">Bahasa aktif: {active}</span></div><div className="language-grid">{languages.map(language=><button key={language.name} className={active===language.name?"language-card chosen":"language-card"} style={{"--language-tone":language.tone} as LanguageStyle} onClick={()=>choose(language.name)}><span className="language-mark"><Braces size={18}/></span><b>{language.name}</b><small>{language.focus}</small></button>)}</div><article className="content-panel language-preview" style={{"--language-tone":current.tone} as LanguageStyle}><div><span className="eyebrow">CONTOH {current.name.toUpperCase()}</span><h3>{current.name}</h3><p>{current.focus}</p></div><pre><code>{current.code}</code></pre></article></section>;
}
