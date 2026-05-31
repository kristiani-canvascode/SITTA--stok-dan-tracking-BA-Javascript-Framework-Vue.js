// Mendaftarkan Global Filter untuk mengubah angka menjadi format Rupiah
Vue.filter('formatRupiah', function (value) {
    if (!value) return 'Rp 0';
    return 'Rp ' + value.toLocaleString('id-ID');
});

// Mendaftarkan Global Filter untuk menambahkan kata 'buah' di belakang angka
Vue.filter('formatSatuan', function (value) {
    return (value || 0) + ' buah';
});

// Inisialisasi Root Vue Instance
new Vue({
    el: '#app',
    data: {
        // State awal saat website dibuka adalah halaman stok
        currentTab: 'stok' 
    }
});