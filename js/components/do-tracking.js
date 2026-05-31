Vue.component('ba-do-tracking', function (resolve, reject) {
    fetch('./templates/do-tracking.html')
        .then(res => res.text())
        .then(html => {
            resolve({
                template: html,
                data() {
                    return {
                        trackingData: [], pengirimanList: [], paketList: [],
                        searchQuery: '', searchResult: null, hasSearched: false, newProgress: '',
                        sequence: 1,
                        formData: this.getEmptyForm()
                    };
                },
                created() {
                    ApiService.fetchBahanAjar().then(data => {
                        if(data) {
                            this.trackingData = data.tracking;
                            this.pengirimanList = data.pengirimanList;
                            this.paketList = data.paket;
                            this.generateDO();
                        }
                    });
                },
                // WATCHER 2 (Kriteria 1.5 - 10 Poin)
                watch: {
                    'formData.paket'(kodeBaru) {
                        const paket = this.paketList.find(p => p.kode === kodeBaru);
                        this.formData.total = paket ? paket.harga : 0;
                    }
                },
                computed: {
                    detailPaket() {
                        const pkt = this.paketList.find(p => p.kode === this.formData.paket);
                        return pkt ? pkt.isi : [];
                    }
                },
                methods: {
                    getEmptyForm() {
                        return { noDO: '', nim: '', nama: '', ekspedisi: '', paket: '', tanggalKirim: new Date().toISOString().split('T')[0], total: 0 };
                    },
                    generateDO() {
                        let max = 0; 
                        const thn = new Date().getFullYear();
                        this.trackingData.forEach(item => {
                            Object.keys(item).forEach(k => {
                                if (k.startsWith(`DO${thn}-`)) {
                                    let num = parseInt(k.split('-')[1]);
                                    if (num > max) max = num;
                                }
                            });
                        });
                        this.sequence = max + 1;
                        this.formData.noDO = `DO${thn}-${String(this.sequence).padStart(3, '0')}`;
                    },
                    searchDO() {
                        const q = this.searchQuery.trim().toLowerCase();
                        if (!q) return;
                        this.hasSearched = true;
                        this.searchResult = null;
                        
                        for (let item of this.trackingData) {
                            const doKey = Object.keys(item)[0];
                            if (doKey.toLowerCase() === q || item[doKey].nim === q) {
                                this.searchResult = { noDO: doKey, data: item[doKey] };
                                break;
                            }
                        }
                    },
                    resetSearch() {
                        this.searchQuery = ''; this.searchResult = null; this.hasSearched = false;
                    },
                    getLocalTime() {
                        const d = new Date();
                        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
                    },
                    saveDO() {
                        if (!this.formData.nim || !this.formData.nama || !this.formData.paket) return alert('Validasi Gagal!');
                        const DOBaru = {
                            [this.formData.noDO]: {
                                nim: this.formData.nim, nama: this.formData.nama, status: "Diproses",
                                ekspedisi: this.formData.ekspedisi, tanggalKirim: this.formData.tanggalKirim,
                                paket: this.formData.paket, total: this.formData.total,
                                perjalanan: [{ waktu: this.getLocalTime(), keterangan: "DO Dibuat." }]
                            }
                        };
                        this.trackingData.push(DOBaru);
                        alert(`DO Baru ${this.formData.noDO} berhasil dibuat!`);
                        this.formData = this.getEmptyForm();
                        this.generateDO(); 
                    },
                    addProgress() {
                        if (!this.newProgress) return;
                        this.searchResult.data.perjalanan.push({ waktu: this.getLocalTime(), keterangan: this.newProgress });
                        this.searchResult.data.status = "Dalam Perjalanan";
                        this.newProgress = '';
                    }
                }
            });
        })
        .catch(err => reject(err));
});