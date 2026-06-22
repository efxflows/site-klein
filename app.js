document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements - Capture View
    const leadForm = document.getElementById('leadForm');
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const roleSelect = document.getElementById('role');
    const submitBtn = document.getElementById('submitBtn');
    const submitBtnText = submitBtn.querySelector('span:first-child');
    const submitBtnLoader = submitBtn.querySelector('.loader');
    
    const formWrapper = document.getElementById('formWrapper');
    const successWrapper = document.getElementById('successWrapper');
    const successName = document.getElementById('successName');
    const successEmail = document.getElementById('successEmail');
    const resetFormBtn = document.getElementById('resetFormBtn');

    // DOM Elements - Admin View & Switching
    const adminToggleBtn = document.getElementById('adminToggleBtn');
    const backToCaptureBtn = document.getElementById('backToCaptureBtn');
    const captureSection = document.getElementById('captureSection');
    const adminSection = document.getElementById('adminSection');
    
    // DOM Elements - Dashboard Stats & Table
    const statTotal = document.getElementById('statTotal');
    const statDevs = document.getElementById('statDevs');
    const statFounders = document.getElementById('statFounders');
    const searchLeadsInput = document.getElementById('searchLeads');
    const clearLeadsBtn = document.getElementById('clearLeadsBtn');
    const leadsTableBody = document.getElementById('leadsTableBody');
    const noLeadsMessage = document.getElementById('noLeadsMessage');
    const exportCsvBtn = document.getElementById('exportCsvBtn');

    // Initial Mock Seed Data (so the dashboard is not empty at first view)
    const seedLeads = [
        { id: '1', name: 'Ada Lovelace', email: 'ada@computing.org', role: 'backend', date: new Date(Date.now() - 3600000 * 24 * 3).toISOString() },
        { id: '2', name: 'Alan Turing', email: 'alan@enigma.net', role: 'devops', date: new Date(Date.now() - 3600000 * 24 * 2).toISOString() },
        { id: '3', name: 'Grace Hopper', email: 'grace@compiler.edu', role: 'frontend', date: new Date(Date.now() - 3600000 * 12).toISOString() },
        { id: '4', name: 'Linus Torvalds', email: 'linus@git-kernel.org', role: 'founder', date: new Date(Date.now() - 3600000 * 2).toISOString() }
    ];

    // Local Storage Operations
    function getLeads() {
        const data = localStorage.getItem('antigravity_leads');
        if (!data) {
            localStorage.setItem('antigravity_leads', JSON.stringify(seedLeads));
            return seedLeads;
        }
        return JSON.parse(data);
    }

    function saveLeads(leads) {
        localStorage.setItem('antigravity_leads', JSON.stringify(leads));
    }

    // Input Validation Helpers
    function showError(inputEl, errorElId) {
        const group = inputEl.closest('.form-group');
        group.classList.add('has-error');
    }

    function clearError(inputEl) {
        const group = inputEl.closest('.form-group');
        group.classList.remove('has-error');
    }

    function validateEmail(email) {
        // Simple robust email regex
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    }

    function validateField(input) {
        if (input.id === 'fullName') {
            if (input.value.trim().length < 3) {
                showError(input);
                return false;
            } else {
                clearError(input);
                return true;
            }
        }
        
        if (input.id === 'email') {
            if (!validateEmail(input.value.trim())) {
                showError(input);
                return false;
            } else {
                clearError(input);
                return true;
            }
        }

        if (input.id === 'role') {
            if (!input.value) {
                showError(input);
                return false;
            } else {
                clearError(input);
                return true;
            }
        }
        return true;
    }

    // Real-time input listeners
    [fullNameInput, emailInput, roleSelect].forEach(input => {
        input.addEventListener('input', () => {
            validateField(input);
        });
        input.addEventListener('blur', () => {
            validateField(input);
        });
    });

    // Form Submit Event
    leadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Validate all fields
        const isNameValid = validateField(fullNameInput);
        const isEmailValid = validateField(emailInput);
        const isRoleValid = validateField(roleSelect);
        
        if (!isNameValid || !isEmailValid || !isRoleValid) {
            return; // Stop submission if invalid
        }

        // Show loading state
        submitBtn.disabled = true;
        submitBtnText.textContent = 'Registering...';
        submitBtnLoader.classList.remove('hidden');

        // Simulate API request delay
        setTimeout(() => {
            const name = fullNameInput.value.trim();
            const email = emailInput.value.trim();
            const role = roleSelect.value;
            
            // Add new lead to LocalStorage
            const newLead = {
                id: Date.now().toString(),
                name,
                email,
                role,
                date: new Date().toISOString()
            };
            
            const leads = getLeads();
            leads.unshift(newLead); // Add to the top
            saveLeads(leads);

            // Populate and show success state
            successName.textContent = name;
            successEmail.textContent = email;
            
            formWrapper.classList.add('hidden');
            successWrapper.classList.remove('hidden');

            // Reset loading button state
            submitBtn.disabled = false;
            submitBtnText.textContent = 'Request Access';
            submitBtnLoader.classList.add('hidden');
            
            // Re-render dashboard dashboard
            renderDashboard();
        }, 1200);
    });

    // Reset Form button action (from success screen)
    resetFormBtn.addEventListener('click', () => {
        leadForm.reset();
        successWrapper.classList.add('hidden');
        formWrapper.classList.remove('hidden');
    });

    // Section Switchers
    adminToggleBtn.addEventListener('click', () => {
        if (captureSection.classList.contains('active')) {
            // Transitioning to Admin Console
            captureSection.classList.remove('active');
            adminSection.classList.add('active');
            adminToggleBtn.querySelector('span').textContent = 'Live Form';
            adminToggleBtn.querySelector('svg').outerHTML = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`;
            renderDashboard();
        } else {
            // Transitioning back to Capture Page
            adminSection.classList.remove('active');
            captureSection.classList.add('active');
            adminToggleBtn.querySelector('span').textContent = 'Console';
            adminToggleBtn.querySelector('svg').outerHTML = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
        }
    });

    backToCaptureBtn.addEventListener('click', () => {
        adminSection.classList.remove('active');
        captureSection.classList.add('active');
        adminToggleBtn.querySelector('span').textContent = 'Console';
        adminToggleBtn.querySelector('svg').outerHTML = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    });

    // Render Dashboard Table and Stats
    function renderDashboard() {
        const leads = getLeads();
        const searchQuery = searchLeadsInput.value.toLowerCase().trim();
        
        // Filter leads based on search query
        const filteredLeads = leads.filter(lead => {
            return lead.name.toLowerCase().includes(searchQuery) || 
                   lead.email.toLowerCase().includes(searchQuery);
        });

        // Compute Stats
        const total = leads.length;
        const devs = leads.filter(l => ['frontend', 'backend', 'devops'].includes(l.role)).length;
        const founders = leads.filter(l => ['founder', 'product'].includes(l.role)).length;
        
        statTotal.textContent = total;
        statDevs.textContent = devs;
        statFounders.textContent = founders;

        // Render Table Body
        leadsTableBody.innerHTML = '';
        
        if (filteredLeads.length === 0) {
            noLeadsMessage.classList.remove('hidden');
            return;
        }
        noLeadsMessage.classList.add('hidden');

        filteredLeads.forEach(lead => {
            const tr = document.createElement('tr');
            
            // Format date nicely
            const leadDate = new Date(lead.date);
            const formattedDate = leadDate.toLocaleDateString(undefined, { 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            tr.innerHTML = `
                <td><strong>${escapeHtml(lead.name)}</strong></td>
                <td>${escapeHtml(lead.email)}</td>
                <td><span class="role-badge role-${lead.role}">${lead.role}</span></td>
                <td>${formattedDate}</td>
                <td class="text-right">
                    <button class="lead-delete-btn" data-id="${lead.id}" title="Remove lead">
                        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                </td>
            `;
            
            // Attach delete handler to button
            tr.querySelector('.lead-delete-btn').addEventListener('click', (e) => {
                const leadId = e.currentTarget.getAttribute('data-id');
                deleteLead(leadId);
            });
            
            leadsTableBody.appendChild(tr);
        });
    }

    // Delete single lead
    function deleteLead(id) {
        let leads = getLeads();
        leads = leads.filter(l => l.id !== id);
        saveLeads(leads);
        renderDashboard();
    }

    // Clear all leads
    clearLeadsBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to permanently clear all registered leads?')) {
            saveLeads([]);
            renderDashboard();
        }
    });

    // Search input listener
    searchLeadsInput.addEventListener('input', () => {
        renderDashboard();
    });

    // Export CSV
    exportCsvBtn.addEventListener('click', () => {
        const leads = getLeads();
        if (leads.length === 0) {
            alert('There are no leads to export.');
            return;
        }

        // CSV Header
        let csvContent = 'ID,Name,Email,Role,RegisteredAt\n';
        
        // CSV Rows
        leads.forEach(lead => {
            const row = [
                lead.id,
                `"${lead.name.replace(/"/g, '""')}"`,
                `"${lead.email.replace(/"/g, '""')}"`,
                lead.role,
                lead.date
            ].join(',');
            csvContent += row + '\n';
        });

        // Trigger file download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `antigravity_leads_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // Simple HTML escaping helper to prevent XSS in mock view
    function escapeHtml(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
