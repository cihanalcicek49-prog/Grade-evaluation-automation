// --- MODEL (Veri ve Hesaplama Mantığı) ---

class Subject {
    constructor(name, midterm, final) {
        this.id = Date.now(); // Benzersiz kimlik
        this.name = name;
        this.midterm = midterm;
        this.final = final;
        this.average = this.calculateAverage();
        this.letterGrade = this.determineLetterGrade();
        this.status = this.average >= 60 ? 'passed' : 'failed';
    }

    calculateAverage() {
        return (this.midterm * 0.4) + (this.final * 0.6);
    }

    determineLetterGrade() {
        const avg = this.average;
        if (avg >= 90) return 'AA';
        if (avg >= 85) return 'BA';
        if (avg >= 80) return 'BB';
        if (avg >= 75) return 'CB';
        if (avg >= 70) return 'CC';
        if (avg >= 65) return 'DC';
        if (avg >= 60) return 'DD';
        if (avg >= 50) return 'FD';
        return 'FF';
    }
}

class GradeSheet {
    constructor() {
        this.subjects = StorageManager.load();
    }

    addSubject(name, midterm, final) {
        const newSubject = new Subject(name, midterm, final);
        this.subjects.push(newSubject);
        StorageManager.save(this.subjects);
        return newSubject;
    }

    deleteSubject(id) {
        this.subjects = this.subjects.filter(s => s.id !== id);
        StorageManager.save(this.subjects);
    }

    clearAll() {
        this.subjects = [];
        StorageManager.clear();
    }

    getGeneralAverage() {
        if (this.subjects.length === 0) return 0;
        const total = this.subjects.reduce((sum, s) => sum + s.average, 0);
        return total / this.subjects.length;
    }
}

// --- STORAGE MANAGER (Veri Saklama) ---

class StorageManager {
    static STORAGE_KEY = 'academic_grades';

    static save(data) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    }

    static load() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    }

    static clear() {
        localStorage.removeItem(this.STORAGE_KEY);
    }
}

// --- UI CONTROLLER (Arayüz Yönetimi) ---

class UIController {
    constructor(gradeSheet) {
        this.gradeSheet = gradeSheet;
        this.form = document.getElementById('subjectForm');
        this.subjectList = document.getElementById('subjectList');
        this.generalAverageEl = document.getElementById('generalAverage');
        this.totalSubjectsEl = document.getElementById('totalSubjects');
        this.clearAllBtn = document.getElementById('clearAllBtn');

        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.subjectList.addEventListener('click', (e) => this.handleListClick(e));
        this.clearAllBtn.addEventListener('click', () => this.handleClearAll());
        this.updateUI();
    }

    handleFormSubmit(e) {
        e.preventDefault();
        const name = document.getElementById('subjectName').value;
        const midterm = parseFloat(document.getElementById('midterm').value);
        const final = parseFloat(document.getElementById('final').value);

        if (this.validateInputs(midterm, final)) {
            this.gradeSheet.addSubject(name, midterm, final);
            this.form.reset();
            this.updateUI();
        }
    }

    handleListClick(e) {
        if (e.target.closest('.delete-subject')) {
            const card = e.target.closest('.subject-card');
            const id = parseInt(card.dataset.id);
            this.gradeSheet.deleteSubject(id);
            this.updateUI();
        }
    }

    handleClearAll() {
        if (confirm('Tüm dersleri silmek istediğinize emin misiniz?')) {
            this.gradeSheet.clearAll();
            this.updateUI();
        }
    }

    validateInputs(midterm, final) {
        if (isNaN(midterm) || isNaN(final) || midterm < 0 || midterm > 100 || final < 0 || final > 100) {
            alert('Lütfen 0-100 arasında geçerli notlar girin.');
            return false;
        }
        return true;
    }

    updateUI() {
        this.renderList();
        this.renderStats();
    }

    renderList() {
        this.subjectList.innerHTML = '';
        const subjects = this.gradeSheet.subjects;

        if (subjects.length === 0) {
            this.subjectList.innerHTML = '<div class="empty-state">Henüz ders eklenmedi.</div>';
            this.clearAllBtn.classList.add('hidden');
            return;
        }

        this.clearAllBtn.classList.remove('hidden');

        subjects.forEach(s => {
            const statusClass = s.status === 'passed' ? 'bg-success' : 'bg-danger';
            const cardHtml = `
                <div class="subject-card" data-id="${s.id}">
                    <span class="grade-badge ${statusClass}">${s.letterGrade}</span>
                    <h3>${s.name}</h3>
                    <div class="card-stats">
                        <p><span class="label">Vize:</span> <strong>${s.midterm}</strong></p>
                        <p><span class="label">Final:</span> <strong>${s.final}</strong></p>
                        <p><span class="label">Ortalama:</span> <strong>${s.average.toFixed(2)}</strong></p>
                    }
                    <button class="delete-subject material-symbols-outlined">delete</button>
                </div>
            `;
            this.subjectList.insertAdjacentHTML('beforeend', cardHtml);
        });
    }

    renderStats() {
        this.generalAverageEl.textContent = this.gradeSheet.getGeneralAverage().toFixed(2);
        this.totalSubjectsEl.textContent = this.gradeSheet.subjects.length;
    }
}

// Uygulamayı Başlat
const myGradeSheet = new GradeSheet();
const app = new UIController(myGradeSheet);