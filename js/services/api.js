const ApiService = {
    async fetchBahanAjar() {
        try {
            const response = await fetch('./data/dataBahanAjar.json');
            if (!response.ok) throw new Error('Network error');
            return await response.json();
        } catch (error) {
            console.error("Gagal load JSON:", error);
            return null;
        }
    }
};