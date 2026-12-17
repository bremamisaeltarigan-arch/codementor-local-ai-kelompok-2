// Bentuk data yang dipakai komponen frontend.
export type User = { id: number; name: string; email: string; role: "admin" | "mahasiswa" };
export type Module = { id: number; title: string; category: string; content: string; source_filename?: string; indexed_chunks?: number };
export type PromptTemplate = { id: number; title: string; summary: string; prompt: string };
export type Source = { id: number; title: string; category: string; content: string; similarity: number; source_filename?: string };
export type Attachment = { file: File; preview: string; kind: "image" | "text" };
