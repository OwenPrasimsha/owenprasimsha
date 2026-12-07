import { config, fields, collection, singleton } from "@keystatic/core";

// Teks dua bahasa: setiap field berisi { en, id }.
const t = (label: string, multiline = false) =>
  fields.object(
    {
      en: fields.text({ label: "EN", multiline }),
      id: fields.text({ label: "ID", multiline }),
    },
    { label, layout: [6, 6] },
  );
const tList = (label: string) =>
  fields.object(
    {
      en: fields.array(fields.text({ label: "EN" }), {
        label: "EN",
        itemLabel: (p) => p.value,
      }),
      id: fields.array(fields.text({ label: "ID" }), {
        label: "ID",
        itemLabel: (p) => p.value,
      }),
    },
    { label },
  );

export default config({
  storage: {
    kind: "cloud",
  },
  cloud: {
    project: "opteam/owenprasimsha",
  },
  ui: {
    brand: { name: "Owen Prasimsha" },
  },
  collections: {
    portfolio: collection({
      label: "Portfolio",
      slugField: "title",
      path: "src/content/portfolio/*",
      format: { data: "yaml" },
      columns: ["title", "year"],
      schema: {
        title: fields.slug({ name: { label: "Judul" } }),
        cover: fields.image({
          label: "Gambar",
          directory: "src/assets/portfolio",
          publicPath: "/src/assets/portfolio/",
          validation: { isRequired: true },
        }),
        slide: fields.image({
          label: "Gambar slider (4:5)",
          description: "Opsional. Bila kosong, slider memakai Gambar di atas.",
          directory: "src/assets/portfolio",
          publicPath: "/src/assets/portfolio/",
        }),
        category: t("Kategori"),
        year: fields.text({ label: "Tahun" }),
        description: t("Deskripsi singkat", true),
        link: fields.url({ label: "Link eksternal" }),
      },
    }),
  },
  singletons: {
    ascii: singleton({
      label: "ASCII Generator",
      path: "src/content/ascii",
      format: { data: "yaml" },
      schema: {
        title: t("Judul"),
        seoTitle: t("Meta title"),
        intro: t("Penjelasan", true),
        modeText: t("Mode teks"),
        modeImage: t("Mode gambar"),
        textLabel: t("Label teks"),
        defaultText: t("Teks awal"),
        imageLabel: t("Label gambar"),
        empty: t("Pratinjau kosong"),
        width: t("Lebar"),
        characters: t("Karakter"),
        classic: t("Pilihan klasik"),
        blocks: t("Pilihan blok"),
        custom: t("Pilihan kustom"),
        customLabel: t("Label karakter kustom"),
        color: t("Warna teks"),
        background: t("Warna latar"),
        invert: t("Balik"),
        copyHtml: t("Tombol salin HTML"),
        copyText: t("Tombol salin teks"),
        download: t("Tombol unduh"),
        copied: t("Pesan tersalin"),
        copyFailed: t("Pesan gagal salin"),
        imageError: t("Pesan gambar gagal"),
      },
    }),
    invoice: singleton({
      label: "Invoice Generator",
      path: "src/content/invoice",
      format: { data: "yaml" },
      schema: {
        title: t("Judul"),
        seoTitle: t("Meta title"),
        intro: t("Penjelasan", true),
        yourDetails: t("Kelompok detail usaha"),
        client: t("Kelompok klien"),
        name: t("Nama"),
        details: t("Alamat & kontak"),
        logo: t("Logo"),
        removeLogo: t("Tombol hapus logo"),
        currency: t("Mata uang"),
        language: t("Bahasa invoice"),
        accent: t("Warna aksen"),
        items: t("Kelompok item"),
        addItem: t("Tombol tambah item"),
        remove: t("Tombol hapus item"),
        discountTax: t("Kelompok diskon & pajak"),
        discountType: t("Jenis diskon"),
        taxName: t("Nama pajak"),
        taxRate: t("Tarif pajak"),
        paymentNotes: t("Kelompok pembayaran & catatan"),
        sheetTitle: t("Lembar: judul"),
        from: t("Lembar: dari"),
        billTo: t("Lembar: untuk"),
        number: t("Lembar: nomor"),
        date: t("Lembar: tanggal"),
        due: t("Lembar: jatuh tempo"),
        description: t("Lembar: deskripsi"),
        qty: t("Lembar: qty"),
        price: t("Lembar: harga"),
        amount: t("Lembar: jumlah"),
        subtotal: t("Lembar: subtotal"),
        discount: t("Lembar: diskon"),
        tax: t("Lembar: pajak"),
        total: t("Lembar: total"),
        payment: t("Lembar: detail pembayaran"),
        notes: t("Lembar: catatan"),
        preview: t("Nama pratinjau (pembaca layar)"),
        download: t("Tombol simpan PDF"),
        newInvoice: t("Tombol invoice baru"),
        hint: t("Petunjuk PDF", true),
        saved: t("Info penyimpanan", true),
        clear: t("Tombol hapus data"),
        confirmNew: t("Konfirmasi invoice baru"),
        confirmClear: t("Konfirmasi hapus data"),
        cleared: t("Pesan terhapus"),
        imageError: t("Pesan gambar gagal"),
      },
    }),
    home: singleton({
      label: "Homepage",
      path: "src/content/home",
      format: { data: "yaml" },
      schema: {
        seo: fields.object(
          { title: t("Meta title"), description: t("Meta description", true) },
          { label: "SEO (meta)" },
        ),
        nav: fields.object(
          {
            work: t("Work"),
            about: t("About"),
            services: t("Services"),
            tools: t("Tools"),
            contact: t("Contact"),
          },
          { label: "Header / navigasi" },
        ),
        hero: fields.object(
          {
            title: fields.text({ label: "Judul" }),
            role: t("Peran"),
            subtitle: t("Subjudul", true),
            button: t("Tombol"),
            splashHint: t("Petunjuk splash"),
          },
          { label: "Hero" },
        ),
        skill: fields.object(
          {
            label: t("Label section"),
            groups: fields.array(
              fields.object({
                label: t("Nama kelompok"),
                items: tList("Daftar"),
              }),
              {
                label: "Kelompok",
                itemLabel: (p) => p.fields.label.fields.en.value,
              },
            ),
          },
          { label: "Skill" },
        ),
        selected: fields.object(
          {
            label: t("Label section"),
            heading: t("Judul"),
            intro: t("Penjelasan singkat", true),
            linkLabel: t("Label tautan proyek"),
            cursorLabel: t("Label kursor saat hover card"),
          },
          { label: "Selected projects" },
        ),
        moreWork: fields.object(
          { label: t("Judul section") },
          { label: "Portfolio (slider)" },
        ),
        tools: fields.object(
          {
            label: t("Label section"),
            linkLabel: t("Label tautan"),
            items: fields.array(
              fields.object({
                title: t("Nama"),
                text: t("Deskripsi", true),
                href: fields.text({
                  label: "Tautan",
                  description: "Halaman di situs ini (versi EN), mis. /tools/ascii, atau URL lengkap.",
                }),
              }),
              {
                label: "Tool",
                itemLabel: (p) => p.fields.title.fields.en.value,
              },
            ),
          },
          { label: "Tools" },
        ),
        about: fields.object(
          { label: t("Label section"), text: t("Teks", true) },
          { label: "Tentang" },
        ),
        services: fields.object(
          {
            label: t("Label section"),
            items: fields.array(
              fields.object({
                title: t("Judul"),
                text: t("Deskripsi", true),
                tags: fields.array(fields.text({ label: "Tag" }), {
                  label: "Tag",
                  itemLabel: (p) => p.value,
                }),
              }),
              {
                label: "Layanan",
                itemLabel: (p) => p.fields.title.fields.en.value,
              },
            ),
          },
          { label: "Layanan" },
        ),
        cta: fields.object(
          {
            label: t("Label section"),
            title: t("Judul"),
            text: t("Teks"),
            whatsapp: t("Tombol WhatsApp"),
            email: t("Tombol Email"),
          },
          { label: "CTA" },
        ),
        contact: fields.object(
          {
            email: fields.text({ label: "Email" }),
            phone: fields.text({ label: "WhatsApp (tampilan)" }),
            whatsappUrl: fields.url({ label: "WhatsApp (tautan)" }),
            location: t("Lokasi"),
            linkedin: fields.url({ label: "LinkedIn" }),
            github: fields.url({ label: "GitHub" }),
          },
          { label: "Kontak" },
        ),
        footer: fields.object(
          { backToTop: t("Kembali ke atas") },
          { label: "Footer" },
        ),
      },
    }),
  },
});
