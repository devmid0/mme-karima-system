// 1. إعدادات Firebase
const firebaseConfig = {
    apiKey: "AIzaSyDIBAWkpvcmHwt3Nxti34ML68fu0CHRkxc",
    authDomain: "mme-karima-2b0e1.firebaseapp.com",
    databaseURL: "https://mme-karima-2b0e1-default-rtdb.firebaseio.com",
    projectId: "mme-karima-2b0e1",
    storageBucket: "mme-karima-2b0e1.firebasestorage.app",
    messagingSenderId: "816288314686",
    appId: "1:816288314686:web:fb5613f9d49be1f4ad686f"
};

if (!firebase.apps.length) { firebase.initializeApp(firebaseConfig); }
const database = firebase.database();

let students = [];
let selectedGrade = null;
let selectedAmount = 150;

// 2. دالة الحذف
function deleteStudent(id) {
    if (confirm("هل أنت متأكد من حذف هذا الطالب؟")) {
        database.ref('students/' + id).remove()
            .catch(err => console.error("خطأ في الحذف:", err));
    }
}

// 3. دالة العرض (تحسين الأداء ومنع الرعشة)
function renderList() {
    const list = document.getElementById('studentsList');
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";

    // الفلترة
    const filtered = students.filter(s => s.name.toLowerCase().includes(searchTerm));

    // بناء القائمة (استخدام الـ Classes اللي في الـ CSS بدل الـ Inline Styles)
    const htmlString = filtered.map(s => `
        <div class="student-card">
            <div class="student-info">
                <span class="student-name">${s.name}</span>
                <span class="student-meta">${s.grade} | ${s.paymentAmount} ج.م</span>
            </div>
            <button onclick="deleteStudent('${s.id}')" class="delete-btn">حذف</button>
        </div>
    `).join('');

    // تحديث الـ DOM فقط لو فيه تغيير حقيقي لمنع الرعشة
    if (list.innerHTML !== htmlString) {
        list.innerHTML = htmlString;
    }

    // 4. تحديث الإحصائيات
    const totalStudents = document.getElementById('totalStudents');
    const totalRevenue = document.getElementById('totalRevenue');
    
    if (totalStudents) totalStudents.textContent = filtered.length;
    if (totalRevenue) {
        const sum = filtered.reduce((acc, s) => acc + (Number(s.paymentAmount) || 0), 0);
        totalRevenue.textContent = sum + " ج.م";
    }
    
    // إخفاء الـ Empty State لو فيه داتا
    const emptyState = document.getElementById('emptyState');
    if (emptyState) {
        emptyState.style.display = filtered.length === 0 ? 'block' : 'none';
    }
}

// 6. التحكم في الواجهة
window.addEventListener('DOMContentLoaded', () => {
    const nameInput = document.getElementById('studentName');
    const addBtn = document.getElementById('addBtn');
    const form = document.getElementById('addStudentForm');
    const searchInput = document.getElementById('searchInput');

    // اختيار السنة الدراسية
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('grade-chip')) {
            document.querySelectorAll('.grade-chip').forEach(c => c.classList.remove('active'));
            e.target.classList.add('active');

            selectedGrade = e.target.getAttribute('data-grade');
            const level = e.target.getAttribute('data-level');
            selectedAmount = (level === '3') ? 200 : 150;

            const paymentContainer = document.getElementById('paymentChipsContainer');
            if (paymentContainer) {
                paymentContainer.innerHTML = `<button type="button" class="chip payment-chip active">${selectedAmount} ج.م</button>`;
            }
            checkValidation();
        }
    });

    function checkValidation() {
        if (!nameInput || !addBtn) return;
        const name = nameInput.value.trim();
        const isReady = (name !== "" && selectedGrade !== null);
        addBtn.disabled = !isReady;
        addBtn.style.opacity = isReady ? "1" : "0.5";
    }

    if (nameInput) nameInput.addEventListener('input', checkValidation);

    // إضافة طالب جديد
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            database.ref('students').push().set({
                name: nameInput.value.trim(),
                grade: selectedGrade,
                paymentAmount: selectedAmount,
                registrationDate: new Date().toLocaleDateString('en-CA')
            }).then(() => {
                form.reset();
                selectedGrade = null;
                document.querySelectorAll('.grade-chip').forEach(c => c.classList.remove('active'));
                checkValidation();
            }).catch(err => console.error("فشل الإضافة:", err));
        });
    }

    // تحميل البيانات من Firebase
    database.ref('students').on('value', (snapshot) => {
        const data = snapshot.val();
        students = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
        renderList(); 
    });

    if (searchInput) {
        searchInput.addEventListener('input', renderList);
    }
});