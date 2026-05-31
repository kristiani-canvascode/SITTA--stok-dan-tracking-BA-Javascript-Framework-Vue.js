Vue.component('ba-stock-table', function (resolve, reject) {
    fetch('./templates/stock-table.html')
        .then(res => res.text())
        .then(html => {
            resolve({
                template: html,
                data() {
                    return {
                        stokData: [], masterData: { upbjjList: [], kategoriList: [] },
                        filters: { upbjj: '', kategori: '', reorderOnly: false },
                        sort: { by: 'judul', asc: true },
                        formData: this.getEmptyForm(),
                        isEditing: false
                    };
                },
                created() {
                    ApiService.fetchBahanAjar().then(data => {
                        if(data) {
                            this.stokData = data.stok;
                            this.masterData.upbjjList = data.upbjjList;
                            this.masterData.kategoriList = data.kategoriList;
                        }
                    });
                },
                // WATCHER 1 (Kriteria 1.5 - 10 Poin)
                watch: {
                    'filters.upbjj'(newVal) {
                        if (newVal === '') this.filters.kategori = '';
                    }
                },
                // COMPUTED PROPERTY (Kriteria 1.4 - 10 Poin)
                computed: {
                    processedStock() {
                        let result = this.stokData.filter(item => {
                            let mUpbjj = !this.filters.upbjj || item.upbjj === this.filters.upbjj;
                            let mKat = !this.filters.kategori || item.kategori === this.filters.kategori;
                            let mReorder = !this.filters.reorderOnly || item.qty === 0 || item.qty < item.safety;
                            return mUpbjj && mKat && mReorder;
                        });

                        return result.sort((a, b) => {
                            let valA = a[this.sort.by], valB = b[this.sort.by];
                            if(typeof valA === 'string') valA = valA.toLowerCase();
                            if(typeof valB === 'string') valB = valB.toLowerCase();
                            let comparison = valA > valB ? 1 : (valA < valB ? -1 : 0);
                            return this.sort.asc ? comparison : (comparison * -1);
                        });
                    }
                },
                methods: {
                    getStatusClass(qty, safety) {
                        if (qty === 0) return 'badge-kosong';
                        if (qty < safety) return 'badge-menipis';
                        return 'badge-aman';
                    },
                    getStatusText(qty, safety) {
                        if (qty === 0) return 'Kosong ❌';
                        if (qty < safety) return 'Menipis ⚠️';
                        return 'Aman ✅';
                    },
                    getEmptyForm() {
                        return { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: '', qty: '', safety: '' };
                    },
                    resetFilters() {
                        this.filters.upbjj = ''; this.filters.kategori = ''; this.filters.reorderOnly = false;
                    },
                    toggleSort(col) {
                        if(this.sort.by === col) this.sort.asc = !this.sort.asc;
                        else { this.sort.by = col; this.sort.asc = true; }
                    },
                    saveData() {
                        if (!this.formData.kode || !this.formData.judul || this.formData.qty === '') {
                            return alert("Validasi Gagal: Data tidak lengkap!");
                        }
                        if (this.isEditing) {
                            const idx = this.stokData.findIndex(i => i.kode === this.formData.kode);
                            if (idx !== -1) this.$set(this.stokData, idx, { ...this.formData });
                        } else {
                            if (this.stokData.some(i => i.kode === this.formData.kode)) return alert("Kode sudah ada!");
                            this.stokData.push({ ...this.formData });
                        }
                        this.resetForm();
                    },
                    editData(item) { this.isEditing = true; this.formData = { ...item }; },
                    deleteData(kode) {
                        if (confirm(`Yakin menghapus ${kode}?`)) {
                            this.stokData = this.stokData.filter(item => item.kode !== kode);
                        }
                    },
                    resetForm() { this.isEditing = false; this.formData = this.getEmptyForm(); }
                }
            });
        })
        .catch(err => reject(err));
});