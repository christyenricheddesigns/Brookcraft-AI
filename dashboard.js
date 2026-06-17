/* ==========================================
   Bookcraft.ai Dashboard Logic
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- Route Guard ---
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser) {
    window.location.href = 'signin.html';
    return;
  }

  // --- Dynamic Greeting Personalization ---
  const heroTitle = document.querySelector('.home-hero .hero-title');
  if (heroTitle && currentUser.name) {
    const firstName = currentUser.name.split(' ')[0];
    heroTitle.textContent = `Ready to Write, ${firstName}?`;
  }

  // --- 1. Dynamic Routing & View Management ---
  const views = document.querySelectorAll('.dashboard-view');
  const breadcrumbs = document.getElementById('breadcrumbs');
  const sidebar = document.getElementById('sidebar');
  const sidebarItems = document.querySelectorAll('.nav-item');

  function showView(viewId, trail, activeMenuId) {
    // Hide all views
    views.forEach(v => v.classList.remove('active'));
    
    // Show target view
    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) {
      targetView.classList.add('active');
    }

    // Update Breadcrumbs
    updateBreadcrumbs(trail);

    // Update Active Sidebar Link
    sidebarItems.forEach(item => {
      item.classList.remove('active');
      if (item.id === activeMenuId) {
        item.classList.add('active');
      }
    });

    // Close sidebar on mobile after navigating
    sidebar.classList.remove('open');
  }

  function updateBreadcrumbs(trail) {
    breadcrumbs.innerHTML = '';
    trail.forEach((item, index) => {
      const isLast = index === trail.length - 1;
      
      const span = document.createElement('span');
      span.className = `breadcrumb-item ${isLast ? 'active' : ''}`;
      span.textContent = item;
      breadcrumbs.appendChild(span);

      if (!isLast) {
        const arrow = document.createElement('svg');
        arrow.setAttribute('class', 'breadcrumb-arrow');
        arrow.setAttribute('width', '12');
        arrow.setAttribute('height', '12');
        arrow.setAttribute('viewBox', '0 0 24 24');
        arrow.setAttribute('fill', 'none');
        arrow.setAttribute('stroke', 'currentColor');
        arrow.setAttribute('stroke-width', '2.5');
        
        const poly = document.createElement('polyline');
        poly.setAttribute('points', '9 18 15 12 9 6');
        arrow.appendChild(poly);
        breadcrumbs.appendChild(arrow);
      }
    });
  }

  // --- 2. Sidebar Navigation Handlers ---
  document.getElementById('menu-home').addEventListener('click', (e) => {
    e.preventDefault();
    showView('home', ['Dashboard', 'Home'], 'menu-home');
  });

  document.getElementById('menu-new-books').addEventListener('click', (e) => {
    e.preventDefault();
    startCreateBookFlow();
  });

  document.getElementById('btn-start-writing').addEventListener('click', () => {
    startCreateBookFlow();
  });

  function startCreateBookFlow() {
    showView('step1', ['Dashboard', 'Home', 'Create New Book'], 'menu-new-books');
    resetStepperFlow();
  }

  // Cover Designer, My Books, and Profile placeholder clicks
  const comingSoonMenus = ['menu-cover-designer', 'menu-my-books', 'menu-profile', 'btn-design-cover'];
  comingSoonMenus.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        showToast('This feature is coming soon!', 'info');
      });
    }
  });

  // Logout Navigation Handler
  const logoutBtn = document.getElementById('menu-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('currentUser');
      showToast('Logged out successfully!', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    });
  }

  // Mobile Menu & Desktop Sidebar Toggling
  const sidebarToggle = document.getElementById('sidebar-toggle');
  sidebarToggle.addEventListener('click', () => {
    if (window.innerWidth > 992) {
      document.body.classList.toggle('sidebar-collapsed');
    } else {
      sidebar.classList.toggle('open');
    }
  });

  // Close sidebar clicking outside it on mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 992) {
      if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target) && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
      }
    }
  });


  // --- 3. AI Writing Tip Carousel ---
  const tips = [
    '"Start each chapter with a compelling hook to keep readers engaged. Try asking a question or presenting a conflict right from the first sentence."',
    '"Show, don\'t tell. Instead of telling the reader that a character is angry, describe their clenched jaw, rapid breathing, and sudden silence."',
    '"Write regularly, even if it\'s only 200 words a day. Consistency builds momentum, making it easier to maintain the narrative flow."',
    '"Ensure your protagonist has a clear external goal and a deep internal need. The conflict between the two drives the narrative engine."'
  ];
  let currentTipIndex = 0;
  const tipText = document.getElementById('tip-text');
  const tipDots = document.querySelectorAll('#tip-dots .dot');

  document.getElementById('btn-next-tip').addEventListener('click', () => {
    currentTipIndex = (currentTipIndex + 1) % tips.length;
    
    // Animate change
    tipText.style.opacity = '0';
    tipText.style.transition = 'opacity 0.25s ease';
    
    setTimeout(() => {
      tipText.textContent = tips[currentTipIndex];
      tipText.style.opacity = '1';
      
      // Update dots
      tipDots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentTipIndex);
      });
    }, 250);
  });


  // --- 4. Stepper Wizard Flows ---
  const formStep1 = document.getElementById('form-step1');
  const tabWriteDesc = document.getElementById('tab-write-desc');
  const tabUploadContent = document.getElementById('tab-upload-content');
  const paneWriteDesc = document.getElementById('pane-write-desc');
  const paneUploadContent = document.getElementById('pane-upload-content');

  function resetStepperFlow() {
    formStep1.reset();
    document.getElementById('book-desc').value = '';
    resetUploadState();
    switchTab('desc');
  }

  // Step 1 ➔ Step 2
  document.getElementById('btn-next-to-step2').addEventListener('click', () => {
    if (formStep1.checkValidity()) {
      showView('step2', ['Dashboard', 'Home', 'Create New Book'], 'menu-new-books');
    } else {
      formStep1.reportValidity();
    }
  });

  // Step 2 ➔ Step 1
  document.getElementById('btn-prev-to-step1').addEventListener('click', () => {
    showView('step1', ['Dashboard', 'Home', 'Create New Book'], 'menu-new-books');
  });

  // Tab switching inside Step 2
  function switchTab(type) {
    if (type === 'desc') {
      tabWriteDesc.classList.add('active');
      tabUploadContent.classList.remove('active');
      paneWriteDesc.classList.add('active');
      paneUploadContent.classList.remove('active');
    } else {
      tabUploadContent.classList.add('active');
      tabWriteDesc.classList.remove('active');
      paneUploadContent.classList.add('active');
      paneWriteDesc.classList.remove('active');
    }
  }

  tabWriteDesc.addEventListener('click', () => switchTab('desc'));
  tabUploadContent.addEventListener('click', () => switchTab('upload'));

  // Step 2 Finish Click
  document.getElementById('btn-next-to-finish').addEventListener('click', () => {
    // Simple validation
    const activeTab = tabWriteDesc.classList.contains('active') ? 'desc' : 'upload';
    if (activeTab === 'desc') {
      const descVal = document.getElementById('book-desc').value.trim();
      if (!descVal) {
        showToast('Please provide a book description to proceed.', 'error');
        return;
      }
    } else {
      const hasUploaded = document.getElementById('upload-success-state').classList.contains('active');
      if (!hasUploaded) {
        showToast('Please upload an outline or content file to proceed.', 'error');
        return;
      }
    }

    // Transition finish success
    showToast('Book project created successfully!', 'success');
    setTimeout(() => {
      showView('home', ['Dashboard', 'Home'], 'menu-home');
    }, 1500);
  });


  // --- 5. File Drag & Drop / Upload Simulation ---
  const dragDropZone = document.getElementById('drag-drop-zone');
  const fileUploader = document.getElementById('file-uploader');
  const uploadEmptyState = document.getElementById('upload-empty-state');
  const uploadSuccessState = document.getElementById('upload-success-state');

  const defaultPreviewText = `# Chapter 1: Forgotten Faces

Detective Maya Santos stared at the missing person report, her coffee growing cold. Another case, another vanished life. But this one was different—the victim had been found alive, physically unharmed, but with no memory of the past six months.

"That makes twelve this year," her partner, Marcus, said, leaning over her desk. "All of them found in the woods outside the city. No signs of trauma, just... blank minds."

Maya traced the name on the file. Jacob Thorne. A prominent neuroscientist. If Jacob couldn't remember what happened, who could? She closed the folder, resolving to interview Thorne before the trail went completely cold. The rain beat a steady rhythm against the window, matching the ticking clock in her chest.`;

  function handleFileSelected(file) {
    if (!file) return;

    // Show processing
    showToast('Analyzing content...', 'info');

    // Simulate reading file contents or show mockup success state
    setTimeout(() => {
      document.getElementById('display-file-name').textContent = file.name;
      
      const sizeKB = (file.size / 1024).toFixed(1);
      document.getElementById('display-file-size').textContent = `${sizeKB} KB • Ready to use`;

      // Read file text if it is a plain text file, otherwise display mockup default text
      if (file.type === "text/plain" || file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = function(e) {
          document.getElementById('preview-text-content').textContent = e.target.result;
        };
        reader.readAsText(file);
      } else {
        document.getElementById('preview-text-content').textContent = defaultPreviewText;
      }

      // Toggle views
      uploadEmptyState.classList.remove('active');
      uploadSuccessState.classList.add('active');
      showToast('File uploaded and analyzed successfully!', 'success');
    }, 1000);
  }

  function resetUploadState() {
    uploadEmptyState.classList.add('active');
    uploadSuccessState.classList.remove('active');
    fileUploader.value = '';
  }

  // Click on drag drop area
  dragDropZone.addEventListener('click', () => {
    fileUploader.click();
  });

  document.getElementById('btn-browse-files').addEventListener('click', (e) => {
    e.stopPropagation(); // Stop bubbling to zone click
    fileUploader.click();
  });

  fileUploader.addEventListener('change', (e) => {
    handleFileSelected(e.target.files[0]);
  });

  // Drag over animations
  ['dragenter', 'dragover'].forEach(eventName => {
    dragDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragDropZone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dragDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragDropZone.classList.remove('dragover');
    }, false);
  });

  dragDropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const file = dt.files[0];
    handleFileSelected(file);
  });


  // --- 6. Helper Toast Toast Notification ---
  function showToast(message, type = 'info') {
    const existing = document.querySelector('.dashboard-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'dashboard-toast';
    toast.textContent = message;
    
    if (type === 'error') {
      toast.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    } else if (type === 'success') {
      toast.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    } else {
      toast.style.background = 'linear-gradient(135deg, #3b82f6, #8b5cf6)';
    }
    
    toast.style.cssText += `
      position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);
      padding: 0.875rem 2rem; border-radius: 9999px; color: white;
      font-size: 0.9rem; font-weight: 600;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5); z-index: 9999;
      animation: fadeIn 0.3s ease-out; backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.1);
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

});
