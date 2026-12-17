# Mengisi akun demo, materi dasar 12 bahasa, dan lima prompt awal.
admin = User.find_or_initialize_by(email: "admin@kampus.ac.id")
admin.assign_attributes(name: "Admin", password: "admin123", role: "admin")
admin.save!

student = User.find_or_initialize_by(email: "mahasiswa@kampus.ac.id")
student.assign_attributes(name: "Mahasiswa Demo", password: "mhs123", role: "mahasiswa")
student.save!

language_lessons = [
  ["Dasar Python", "Python", "Variabel: nama = 'Budi'. Tipe dasar: int, float, str, bool. Percabangan memakai if/elif/else; perulangan memakai for dan while. List menyimpan banyak nilai, dictionary menyimpan pasangan kunci dan nilai. Fungsi dibuat dengan def dan mengembalikan hasil memakai return.\n\nContoh:\nangka = 7\nif angka % 2 == 0:\n    print('genap')\nelse:\n    print('ganjil')"],
  ["Dasar JavaScript", "JavaScript", "Gunakan const untuk nilai yang tidak di-assign ulang dan let untuk nilai yang dapat berubah. Tipe umum: number, string, boolean, array, dan object. Percabangan memakai if/else; pengulangan memakai for atau while. Fungsi dapat ditulis dengan function atau arrow function.\n\nContoh:\nconst angka = 7;\nif (angka % 2 === 0) {\n  console.log('genap');\n} else {\n  console.log('ganjil');\n}"],
  ["Dasar TypeScript", "TypeScript", "TypeScript menambahkan pemeriksaan tipe pada JavaScript. Tipe dasar: number, string, boolean, array, dan object. Deklarasikan tipe parameter dan hasil fungsi untuk menemukan kesalahan sebelum program berjalan.\n\nContoh:\nfunction tambah(a: number, b: number): number {\n  return a + b;\n}\nconsole.log(tambah(2, 3));"],
  ["Dasar Java", "Java", "Program Java menggunakan class dan method. Tipe dasar meliputi int, double, char, dan boolean; String dipakai untuk teks. Array menyimpan nilai sejenis. Percabangan memakai if/else dan switch; pengulangan memakai for dan while.\n\nContoh:\nint angka = 7;\nif (angka % 2 == 0) {\n    System.out.println(\"genap\");\n} else {\n    System.out.println(\"ganjil\");\n}"],
  ["Dasar C", "C", "C adalah bahasa prosedural yang menggunakan tipe eksplisit seperti int, float, dan char. Variabel menyimpan nilai; array menyimpan banyak nilai sejenis. Fungsi memiliki tipe hasil. Gunakan printf untuk menampilkan teks dan scanf dengan alamat variabel untuk membaca masukan.\n\nContoh:\nint angka = 7;\nif (angka % 2 == 0) {\n    printf(\"genap\\n\");\n} else {\n    printf(\"ganjil\\n\");\n}"],
  ["Dasar C++", "C++", "C++ mendukung pemrograman prosedural dan berorientasi objek. Tipe umum: int, double, char, bool, dan string. Gunakan vector untuk daftar dinamis, if/else untuk percabangan, dan for/while untuk pengulangan. Fungsi dapat menerima parameter dan mengembalikan nilai.\n\nContoh:\nint angka = 7;\nif (angka % 2 == 0) std::cout << \"genap\";\nelse std::cout << \"ganjil\";"],
  ["Dasar C Sharp", "C#", "C# menggunakan tipe seperti int, double, string, dan bool. Variabel dibuat dengan tipe eksplisit atau var. List<T> menyimpan kumpulan nilai. Gunakan if/else, switch, for, dan foreach. Method mengelompokkan instruksi agar dapat dipakai ulang.\n\nContoh:\nint angka = 7;\nif (angka % 2 == 0) Console.WriteLine(\"genap\");\nelse Console.WriteLine(\"ganjil\");"],
  ["Dasar PHP", "PHP", "Variabel PHP diawali tanda $. Tipe umum meliputi integer, float, string, boolean, array, dan object. Percabangan memakai if/else; pengulangan memakai for, while, dan foreach. Function dibuat dengan kata kunci function.\n\nContoh:\n$angka = 7;\nif ($angka % 2 === 0) {\n    echo 'genap';\n} else {\n    echo 'ganjil';\n}"],
  ["Dasar Go", "Go", "Go memakai deklarasi var atau :=. Tipe dasar termasuk int, float64, string, dan bool. Slice menyimpan daftar nilai. Go memakai if dan for untuk alur kontrol, serta func untuk membuat fungsi. Banyak error dikembalikan sebagai nilai dan perlu diperiksa.\n\nContoh:\nangka := 7\nif angka%2 == 0 {\n    fmt.Println(\"genap\")\n} else {\n    fmt.Println(\"ganjil\")\n}"],
  ["Dasar Ruby", "Ruby", "Ruby menggunakan variabel tanpa deklarasi tipe eksplisit. Array menyimpan daftar dan Hash menyimpan pasangan kunci-nilai. Percabangan memakai if/else; pengulangan umum memakai each dan while. Method dibuat dengan def dan ditutup dengan end.\n\nContoh:\nangka = 7\nif angka.even?\n  puts 'genap'\nelse\n  puts 'ganjil'\nend"],
  ["Dasar Kotlin", "Kotlin", "Gunakan val untuk nilai tetap dan var untuk nilai yang dapat berubah. Tipe dasar mencakup Int, Double, String, dan Boolean. List menyimpan kumpulan data. Kotlin menggunakan if sebagai ekspresi dan for untuk mengulang data. Fungsi dibuat dengan fun.\n\nContoh:\nval angka = 7\nif (angka % 2 == 0) println(\"genap\")\nelse println(\"ganjil\")"],
  ["Dasar Swift", "Swift", "Gunakan let untuk nilai tetap dan var untuk nilai yang dapat berubah. Tipe dasar: Int, Double, String, dan Bool. Array menyimpan beberapa nilai. Percabangan memakai if/else dan pengulangan dapat memakai for-in. Fungsi dibuat dengan func.\n\nContoh:\nlet angka = 7\nif angka % 2 == 0 {\n    print(\"genap\")\n} else {\n    print(\"ganjil\")\n}"]
]

legacy_titles = ["Variabel & Logika Dasar", "Struktur HTML & CSS Layouting", "JavaScript DOM & Event", "Backend Node.js & Express Routing", "Konsep REST API & JSON", "Operasi Database CRUD SQL"]
language_lessons.each_with_index do |(title, category, content), index|
  record = LearningModule.find_by(title: title) || LearningModule.find_by(title: legacy_titles[index]) || LearningModule.new
  record.update!(title: title, category: category, content: content)
end
LearningModule.where(title: legacy_titles).delete_all

[
  ["Pahami konsep", "Minta penjelasan bertahap dengan analogi sederhana.", "Jelaskan konsep berikut dengan bahasa sederhana, analogi, dan contoh singkat: "],
  ["Bedah error", "Analisis pesan error serta langkah perbaikan.", "Bantu analisis error kode ini. Jelaskan penyebab dan perbaikannya: "],
  ["Latihan bertahap", "Buat latihan dari mudah ke menantang.", "Buat latihan bertahap tentang topik ini dan berikan petunjuk: "],
  ["Review kode", "Tinjau keterbacaan, bug, dan praktik aman.", "Tinjau kode ini. Temukan bug dan sarankan perbaikan: "],
  ["Bandingkan pendekatan", "Bandingkan dua cara memecahkan masalah.", "Bandingkan pendekatan berikut beserta kelebihan dan kekurangannya: "]
].each { |title, summary, prompt| PromptTemplate.find_or_create_by!(title: title) { |record| record.summary = summary; record.prompt = prompt } }
