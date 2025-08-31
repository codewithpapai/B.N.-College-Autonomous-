        // Sample data for students and subjects
        const semesterData = {
            '1': {
                subjects: ['Programming Fundamentals', 'Mathematics I', 'Digital Logic', 'Communication Skills'],
                students: [
                    { id: 'UT-231-162-0001', name: 'Amit Sharma' },
                    { id: 'UT-231-162-0002', name: 'Priya Patel' },
                    { id: 'UT-231-162-0003', name: 'Rahul Kumar' },
                    { id: 'UT-231-162-0004', name: 'Sneha Gupta' },
                    { id: 'UT-231-162-0005', name: 'Vikram Singh' },
                    { id: 'UT-231-162-0006', name: 'Neha Reddy' },
                    { id: 'UT-231-162-0007', name: 'Sanjay Verma' }
                ]
            },
            '2': {
                subjects: ['Data Structures', 'Mathematics II', 'Computer Organization', 'Business Economics'],
                students: [
                    { id: 'UT-231-162-0101', name: 'Arun Mehta' },
                    { id: 'UT-231-162-0102', name: 'Divya Joshi' },
                    { id: 'UT-231-162-0103', name: 'Karan Malhotra' },
                    { id: 'UT-231-162-0104', name: 'Neha Reddy' },
                    { id: 'UT-231-162-0105', name: 'Sanjay Verma' },
                    { id: 'UT-231-162-0106', name: 'Anjali Desai' },
                    { id: 'UT-231-162-0107', name: 'Mohit Agarwal' }
                ]
            },
            '3': {
                subjects: ['Database Management', 'Operating Systems', 'Web Technologies', 'Software Engineering'],
                students: [
                    { id: 'UT-231-162-0201', name: 'Anjali Desai' },
                    { id: 'UT-231-162-0202', name: 'Mohit Agarwal' },
                    { id: 'UT-231-162-0203', name: 'Pooja Singh' },
                    { id: 'UT-231-162-0204', name: 'Ravi Shastri' },
                    { id: 'UT-231-162-0205', name: 'Swati Iyer' },
                    { id: 'UT-231-162-0206', name: 'Varun Kumar' },
                    { id: 'UT-231-162-0207', name: 'Kavita Joshi' }
                ]
            }
        };
        // DOM elements
        const semesterSelect = document.getElementById('semester');
        const subjectSelect = document.getElementById('subject');
        const studentList = document.getElementById('student-list');
        const totalStudentsElem = document.getElementById('total-students');
        const presentCountElem = document.getElementById('present-count');
        const absentCountElem = document.getElementById('absent-count');
        const saveBtn = document.getElementById('save-btn');
        const generatePdfBtn = document.getElementById('generate-pdf');
        const resetBtn = document.getElementById('reset-btn');
        const viewReportsBtn = document.getElementById('view-reports');
        const reportsSection = document.getElementById('reports-section');
        const closeReportsBtn = document.getElementById('close-reports');
        const reportsTableBody = document.getElementById('reports-table-body');
        const reportsPagination = document.getElementById('reports-pagination');
        // Modal elements
        const saveModal = document.getElementById('save-modal');
        const pdfModal = document.getElementById('pdf-modal');
        const successModal = document.getElementById('success-modal');
        const resetModal = document.getElementById('reset-modal');
        const deleteModal = document.getElementById('delete-modal');
        const successMessage = document.getElementById('success-message');
        // Current attendance state
        let attendanceState = {
            semester: '',
            subject: '',
            date: '',
            topic: '',
            students: {}
        };
        // Reports data
        let reportsData = [];
        const REPORTS_PER_PAGE = 5;
        let currentReportPage = 1;
        let recordToDelete = null;
        // College logo URL
        const collegeLogoUrl = 'Assets/bn-college-logo.png';
        // Initialize the form
        function initForm() {
            // Set default date as today
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('attendance-date').value = today;
            attendanceState.date = today;
            // Load reports from localStorage
            loadReports();
            // Add event listeners
            semesterSelect.addEventListener('change', handleSemesterChange);
            subjectSelect.addEventListener('change', (e) => {
                attendanceState.subject = e.target.value;
            });
            document.getElementById('attendance-date').addEventListener('change', (e) => {
                attendanceState.date = e.target.value;
            });
            document.getElementById('topic').addEventListener('change', (e) => {
                attendanceState.topic = e.target.value;
            });
            saveBtn.addEventListener('click', () => showModal(saveModal));
            generatePdfBtn.addEventListener('click', () => showModal(pdfModal));
            resetBtn.addEventListener('click', () => showModal(resetModal));
            viewReportsBtn.addEventListener('click', showReports);
            closeReportsBtn.addEventListener('click', hideReports);
            // Modal event listeners
            document.querySelectorAll('.close-modal').forEach(btn => {
                btn.addEventListener('click', () => {
                    hideModal(saveModal);
                    hideModal(pdfModal);
                    hideModal(successModal);
                    hideModal(resetModal);
                    hideModal(deleteModal);
                });
            });
            document.getElementById('cancel-save').addEventListener('click', () => hideModal(saveModal));
            document.getElementById('confirm-save').addEventListener('click', saveAttendance);
            document.getElementById('cancel-pdf').addEventListener('click', () => hideModal(pdfModal));
            document.getElementById('confirm-pdf').addEventListener('click', generatePDF);
            document.getElementById('ok-success').addEventListener('click', () => hideModal(successModal));
            document.getElementById('cancel-reset').addEventListener('click', () => hideModal(resetModal));
            document.getElementById('confirm-reset').addEventListener('click', confirmReset);
            document.getElementById('cancel-delete').addEventListener('click', () => hideModal(deleteModal));
            document.getElementById('confirm-delete').addEventListener('click', confirmDelete);
        }
        // Handle semester change
        function handleSemesterChange(e) {
            const semester = e.target.value;
            attendanceState.semester = semester;
            // Reset subject and student list
            subjectSelect.innerHTML = '<option value="">-- Select Subject --</option>';
            studentList.innerHTML = '';
            attendanceState.students = {};
            updateStats();
            if (semester && semesterData[semester]) {
                // Populate subjects
                semesterData[semester].subjects.forEach(subject => {
                    const option = document.createElement('option');
                    option.value = subject;
                    option.textContent = subject;
                    subjectSelect.appendChild(option);
                });
                // Populate students
                semesterData[semester].students.forEach(student => {
                    const studentItem = document.createElement('div');
                    studentItem.className = 'student-item';
                    
                    // Get initials for avatar
                    const initials = student.name.split(' ').map(n => n[0]).join('');
                    
                    studentItem.innerHTML = `
                        <div class="student-avatar">${initials}</div>
                        <div class="student-info">
                            <div class="student-name">${student.name}</div>
                            <div class="student-roll">${student.id}</div>
                        </div>
                        <div class="attendance-options">
                            <button class="attendance-btn present-btn" data-student="${student.id}">Present</button>
                            <button class="attendance-btn absent-btn" data-student="${student.id}">Absent</button>
                        </div>
                    `;
                    studentList.appendChild(studentItem);
                    // Initialize attendance state for this student
                    attendanceState.students[student.id] = {
                        name: student.name,
                        present: null
                    };
                    // Add event listeners to buttons
                    const presentBtn = studentItem.querySelector('.present-btn');
                    const absentBtn = studentItem.querySelector('.absent-btn');
                    
                    presentBtn.addEventListener('click', () => {
                        attendanceState.students[student.id].present = true;
                        presentBtn.classList.add('active');
                        absentBtn.classList.remove('active');
                        updateStats();
                    });
                    
                    absentBtn.addEventListener('click', () => {
                        attendanceState.students[student.id].present = false;
                        absentBtn.classList.add('active');
                        presentBtn.classList.remove('active');
                        updateStats();
                    });
                });
                updateStats();
            }
        }
        // Update statistics
        function updateStats() {
            const total = Object.keys(attendanceState.students).length;
            const present = Object.values(attendanceState.students).filter(s => s.present === true).length;
            const absent = Object.values(attendanceState.students).filter(s => s.present === false).length;
            totalStudentsElem.textContent = total;
            presentCountElem.textContent = present;
            absentCountElem.textContent = absent;
        }
        // Show modal
        function showModal(modal) {
            // Validate form before showing save modal
            if (modal === saveModal) {
                if (!attendanceState.semester || !attendanceState.subject || !attendanceState.date) {
                    showSuccessModal('Please fill all required fields (semester, subject, and date)');
                    return;
                }
                
                const presentCount = Object.values(attendanceState.students).filter(s => s.present === true).length;
                if (presentCount === 0) {
                    showSuccessModal('Please mark attendance for at least one student');
                    return;
                }
            }
            
            modal.style.display = 'flex';
        }
        // Hide modal
        function hideModal(modal) {
            modal.style.display = 'none';
        }
        // Show success modal with message
        function showSuccessModal(message) {
            successMessage.textContent = message;
            successModal.style.display = 'flex';
        }
        // Save attendance
        function saveAttendance() {
            hideModal(saveModal);
            
            // Create attendance record
            const presentCount = Object.values(attendanceState.students).filter(s => s.present === true).length;
            const absentCount = Object.values(attendanceState.students).filter(s => s.present === false).length;
            
            const attendanceRecord = {
                ...attendanceState,
                id: Date.now(),
                savedAt: new Date().toISOString(),
                presentCount,
                absentCount
            };
            
            // Save to reports
            reportsData.unshift(attendanceRecord);
            localStorage.setItem('attendanceReports', JSON.stringify(reportsData));
            
            showSuccessModal('Attendance saved successfully!');
        }
        // Generate PDF
        function generatePDF() {
            hideModal(pdfModal);
            
            // Validate form
            if (!attendanceState.semester || !attendanceState.subject || !attendanceState.date) {
                showSuccessModal('Please fill all required fields (semester, subject, and date)');
                return;
            }
            
            // Check if jsPDF is loaded
            if (typeof window.jspdf === 'undefined') {
                showSuccessModal('PDF library not loaded. Please check your internet connection and try again.');
                return;
            }
            
            // Use jsPDF with autoTable plugin
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Add college logo at the top center
            try {
                doc.addImage(collegeLogoUrl, 'PNG', 80, 10, 50, 50);
            } catch (error) {
                console.error('Error adding logo to PDF:', error);
            }
            
            // Add header
            doc.setFontSize(18);
            doc.setTextColor(40, 40, 40);
            doc.text('B.N. COLLEGE (AUTONOMOUS)', 105, 70, { align: 'center' });
            doc.setFontSize(14);
            doc.text('BCA Department - Attendance Record', 105, 77, { align: 'center' });
            
            // Add details
            doc.setFontSize(12);
            doc.text(`Semester: ${attendanceState.semester}`, 20, 90);
            doc.text(`Subject: ${attendanceState.subject}`, 20, 97);
            doc.text(`Date: ${attendanceState.date}`, 20, 104);
            if (attendanceState.topic) {
                doc.text(`Topic: ${attendanceState.topic}`, 20, 111);
            }
            
            // Prepare data for the table
            const tableData = [];
            Object.entries(attendanceState.students).forEach(([id, student]) => {
                if (student.present !== null) {
                    tableData.push([
                        id,
                        student.name,
                        student.present ? 'Present' : 'Absent'
                    ]);
                }
            });
            
            // Add table
            doc.autoTable({
                startY: attendanceState.topic ? 120 : 113,
                head: [['Roll No', 'Student Name', 'Status']],
                body: tableData,
                theme: 'grid',
                headStyles: {
                    fillColor: [52, 152, 219],
                    textColor: 255
                },
                alternateRowStyles: {
                    fillColor: [240, 240, 240]
                }
            });
            
            // Add statistics
            const presentCount = Object.values(attendanceState.students).filter(s => s.present === true).length;
            const totalCount = Object.values(attendanceState.students).filter(s => s.present !== null).length;
            const finalY = doc.lastAutoTable.finalY + 10;
            
            doc.text(`Summary: ${presentCount} Present, ${totalCount - presentCount} Absent out of ${totalCount} students`, 20, finalY);
            
            // Save the PDF
            doc.save(`attendance_${attendanceState.semester}_${attendanceState.subject}_${attendanceState.date}.pdf`);
            
            showSuccessModal('PDF generated successfully!');
        }
        // Load reports from localStorage
        function loadReports() {
            const storedReports = localStorage.getItem('attendanceReports');
            if (storedReports) {
                reportsData = JSON.parse(storedReports);
            }
        }
        // Show reports section
        function showReports() {
            renderReportsTable();
            reportsSection.style.display = 'block';
        }
        // Hide reports section
        function hideReports() {
            reportsSection.style.display = 'none';
        }
        // Render reports table
        function renderReportsTable() {
            reportsTableBody.innerHTML = '';
            
            if (reportsData.length === 0) {
                reportsTableBody.innerHTML = `
                    <tr>
                        <td colspan="6" style="text-align: center;">No attendance records found</td>
                    </tr>
                `;
                reportsPagination.innerHTML = '';
                return;
            }
            
            // Calculate pagination
            const totalPages = Math.ceil(reportsData.length / REPORTS_PER_PAGE);
            const startIndex = (currentReportPage - 1) * REPORTS_PER_PAGE;
            const endIndex = Math.min(startIndex + REPORTS_PER_PAGE, reportsData.length);
            
            // Render reports for current page
            for (let i = startIndex; i < endIndex; i++) {
                const report = reportsData[i];
                const row = document.createElement('tr');
                
                row.innerHTML = `
                    <td>${report.date}</td>
                    <td>Semester ${report.semester}</td>
                    <td>${report.subject}</td>
                    <td>${report.presentCount}</td>
                    <td>${report.absentCount}</td>
                    <td class="action-cell">
                        <button class="action-btn btn-primary" onclick="downloadReport(${report.id})">
                            <i class="fas fa-download"></i> PDF
                        </button>
                        <button class="action-btn btn-success" onclick="editReport(${report.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="action-btn btn-danger" onclick="showDeleteModal(${report.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                `;
                
                reportsTableBody.appendChild(row);
            }
            
            // Render pagination
            renderPagination(totalPages);
        }
        // Show delete confirmation modal
        function showDeleteModal(id) {
            recordToDelete = id;
            showModal(deleteModal);
        }
        // Confirm delete action
        function confirmDelete() {
            if (recordToDelete) {
                reportsData = reportsData.filter(r => r.id !== recordToDelete);
                localStorage.setItem('attendanceReports', JSON.stringify(reportsData));
                renderReportsTable();
                hideModal(deleteModal);
                showSuccessModal('Attendance record deleted successfully!');
                recordToDelete = null;
            }
        }
        // Render pagination controls
        function renderPagination(totalPages) {
            reportsPagination.innerHTML = '';
            
            if (totalPages <= 1) return;
            
            for (let i = 1; i <= totalPages; i++) {
                const btn = document.createElement('button');
                btn.className = `pagination-btn ${i === currentReportPage ? 'active' : ''}`;
                btn.textContent = i;
                btn.addEventListener('click', () => {
                    currentReportPage = i;
                    renderReportsTable();
                });
                
                reportsPagination.appendChild(btn);
            }
        }
        // Download report as PDF
        function downloadReport(id) {
            const report = reportsData.find(r => r.id === id);
            if (report) {
                // Check if jsPDF is loaded
                if (typeof window.jspdf === 'undefined') {
                    showSuccessModal('PDF library not loaded. Please check your internet connection and try again.');
                    return;
                }
                
                // Use jsPDF with autoTable plugin
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF();
                
                // Add college logo at the top center
                try {
                    doc.addImage(collegeLogoUrl, 'PNG', 80, 10, 50, 50);
                } catch (error) {
                    console.error('Error adding logo to PDF:', error);
                }
                
                // Add header
                doc.setFontSize(18);
                doc.setTextColor(40, 40, 40);
                doc.text('B.N. COLLEGE (AUTONOMOUS)', 105, 70, { align: 'center' });
                doc.setFontSize(14);
                doc.text('BCA Department - Attendance Record', 105, 77, { align: 'center' });
                
                // Add details
                doc.setFontSize(12);
                doc.text(`Semester: ${report.semester}`, 20, 90);
                doc.text(`Subject: ${report.subject}`, 20, 97);
                doc.text(`Date: ${report.date}`, 20, 104);
                if (report.topic) {
                    doc.text(`Topic: ${report.topic}`, 20, 111);
                }
                
                // Prepare data for the table
                const tableData = [];
                Object.entries(report.students).forEach(([id, student]) => {
                    if (student.present !== null) {
                        tableData.push([
                            id,
                            student.name,
                            student.present ? 'Present' : 'Absent'
                        ]);
                    }
                });
                
                // Add table
                doc.autoTable({
                    startY: report.topic ? 120 : 113,
                    head: [['Roll No', 'Student Name', 'Status']],
                    body: tableData,
                    theme: 'grid',
                    headStyles: {
                        fillColor: [52, 152, 219],
                        textColor: 255
                    },
                    alternateRowStyles: {
                        fillColor: [240, 240, 240]
                    }
                });
                
                // Add statistics
                const presentCount = report.presentCount;
                const totalCount = Object.values(report.students).filter(s => s.present !== null).length;
                const finalY = doc.lastAutoTable.finalY + 10;
                
                doc.text(`Summary: ${presentCount} Present, ${totalCount - presentCount} Absent out of ${totalCount} students`, 20, finalY);
                
                // Save the PDF
                doc.save(`attendance_${report.semester}_${report.subject}_${report.date}.pdf`);
                
                showSuccessModal('PDF downloaded successfully!');
            }
        }
        // Edit report
        function editReport(id) {
            const report = reportsData.find(r => r.id === id);
            if (report) {
                // Load the report data into the form
                semesterSelect.value = report.semester;
                handleSemesterChange({target: {value: report.semester}});
                
                // Wait for subjects to populate
                setTimeout(() => {
                    subjectSelect.value = report.subject;
                    attendanceState.subject = report.subject;
                    
                    document.getElementById('attendance-date').value = report.date;
                    attendanceState.date = report.date;
                    
                    document.getElementById('topic').value = report.topic || '';
                    attendanceState.topic = report.topic || '';
                    
                    // Load student attendance
                    attendanceState.students = {...report.students};
                    
                    // Update UI to reflect attendance status
                    Object.entries(report.students).forEach(([studentId, student]) => {
                        const presentBtn = document.querySelector(`.present-btn[data-student="${studentId}"]`);
                        const absentBtn = document.querySelector(`.absent-btn[data-student="${studentId}"]`);
                        
                        if (presentBtn && absentBtn) {
                            if (student.present === true) {
                                presentBtn.classList.add('active');
                                absentBtn.classList.remove('active');
                            } else if (student.present === false) {
                                absentBtn.classList.add('active');
                                presentBtn.classList.remove('active');
                            }
                        }
                    });
                    
                    updateStats();
                    
                    // Remove the report from the list
                    reportsData = reportsData.filter(r => r.id !== id);
                    localStorage.setItem('attendanceReports', JSON.stringify(reportsData));
                    
                    // Hide reports section
                    hideReports();
                    
                    showSuccessModal('Attendance record loaded for editing. Please review and save again.');
                }, 100);
            }
        }
        // Confirm reset action
        function confirmReset() {
            hideModal(resetModal);
            
            semesterSelect.value = '';
            subjectSelect.innerHTML = '<option value="">-- Select Subject --</option>';
            document.getElementById('attendance-date').value = '';
            document.getElementById('topic').value = '';
            studentList.innerHTML = '';
            
            attendanceState = {
                semester: '',
                subject: '',
                date: '',
                topic: '',
                students: {}
            };
            
            updateStats();
            
            // Set default date as today
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('attendance-date').value = today;
            attendanceState.date = today;
            
            showSuccessModal('Form has been reset successfully!');
        }
        // Make functions available globally for onclick handlers
        window.downloadReport = downloadReport;
        window.editReport = editReport;
        window.showDeleteModal = showDeleteModal;
        // Initialize the form when the page loads
        window.addEventListener('DOMContentLoaded', initForm);