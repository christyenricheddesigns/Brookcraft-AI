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
    views.forEach(v => v.classList.remove('active'));
    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) targetView.classList.add('active');
    updateBreadcrumbs(trail);
    sidebarItems.forEach(item => {
      item.classList.remove('active');
      if (item.id === activeMenuId) item.classList.add('active');
    });
    sidebar.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // Cover Designer menu — opens the cover designer view
  document.getElementById('menu-cover-designer').addEventListener('click', (e) => {
    e.preventDefault();
    openCoverDesigner();
  });

  function openCoverDesigner() {
    showView('cover-designer', ['Dashboard', 'Home', 'Create New Book'], 'menu-cover-designer');
    if (!coverGenerated) {
      document.getElementById('cover-empty-state').style.display = '';
      document.getElementById('cover-designer-panel').style.display = 'none';
      document.getElementById('cover-success-banner').style.display = 'none';
    }
  }

  // My Books — opens My Books grid view
  document.getElementById('menu-my-books').addEventListener('click', (e) => {
    e.preventDefault();
    showView('my-books', ['Dashboard', 'Home', 'My Books'], 'menu-my-books');
  });

  // Profile — opens Profile Settings view
  document.getElementById('menu-profile').addEventListener('click', (e) => {
    e.preventDefault();
    setupProfileData();
    showView('profile', ['Dashboard', 'Home', 'Profile'], 'menu-profile');
  });


  // Design Cover card button on home view
  document.getElementById('btn-design-cover').addEventListener('click', (e) => {
    e.preventDefault();
    openCoverDesigner();
  });

  // Logout
  const logoutBtn = document.getElementById('menu-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('currentUser');
      showToast('Logged out successfully!', 'success');
      setTimeout(() => { window.location.href = 'index.html'; }, 1000);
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

  // Close sidebar when clicking outside on mobile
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
    tipText.style.opacity = '0';
    tipText.style.transition = 'opacity 0.25s ease';
    setTimeout(() => {
      tipText.textContent = tips[currentTipIndex];
      tipText.style.opacity = '1';
      tipDots.forEach((dot, i) => dot.classList.toggle('active', i === currentTipIndex));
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
    // Reset outline state back to idle
    const outlineIdle = document.getElementById('outline-idle');
    const outlineGenerated = document.getElementById('outline-generated');
    if (outlineIdle) outlineIdle.style.display = '';
    if (outlineGenerated) outlineGenerated.style.display = 'none';
  }

  // Step 1 → Step 2
  document.getElementById('btn-next-to-step2').addEventListener('click', () => {
    if (formStep1.checkValidity()) {
      showView('step2', ['Dashboard', 'Home', 'Create New Book'], 'menu-new-books');
    } else {
      formStep1.reportValidity();
    }
  });

  // Step 2 → Step 1
  document.getElementById('btn-prev-to-step1').addEventListener('click', () => {
    showView('step1', ['Dashboard', 'Home', 'Create New Book'], 'menu-new-books');
  });

  // Step 2 → Step 3 (was "Finish Click", now goes to AI Outline)
  document.getElementById('btn-next-to-finish').addEventListener('click', () => {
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
    showView('step3', ['Dashboard', 'Home', 'Create New Book'], 'menu-new-books');
  });

  // Step 3 → Step 2 (Previous)
  document.getElementById('btn-prev-to-step2').addEventListener('click', () => {
    showView('step2', ['Dashboard', 'Home', 'Create New Book'], 'menu-new-books');
  });

  // Step 3 → Step 4 (Next)
  document.getElementById('btn-next-to-cover').addEventListener('click', () => {
    const isGenerated = document.getElementById('outline-generated').style.display !== 'none';
    if (!isGenerated) {
      showToast('Please generate your AI outline first.', 'error');
      return;
    }
    showView('step4', ['Dashboard', 'Home', 'Create New Book'], 'menu-new-books');
  });

  // Step 4 → Step 3 (Previous)
  document.getElementById('btn-prev-to-step3').addEventListener('click', () => {
    showView('step3', ['Dashboard', 'Home', 'Create New Book'], 'menu-new-books');
  });

  // Step 4 → Cover Designer (Next)
  document.getElementById('btn-next-to-cover-from-4').addEventListener('click', () => {
    openCoverDesigner();
  });

  // --- Step 4 Chapter Outline Interactions ---
  const chapterItems = document.querySelectorAll('.chapter-item');
  const previewChapterTitle = document.getElementById('preview-chapter-title');
  const chapterContentTextarea = document.getElementById('chapter-content-textarea');
  const btnEditSaveContent = document.getElementById('btn-edit-save-content');
  const previewTextareaContainer = document.getElementById('preview-textarea-container');

  chapterItems.forEach(item => {
    item.addEventListener('click', (e) => {
      if (e.target.closest('.chapter-approve-btn')) return;

      chapterItems.forEach(i => i.classList.remove('active', 'gradient-border-active'));
      item.classList.add('active', 'gradient-border-active');
      
      const title = item.querySelector('.chapter-title').textContent;
      previewChapterTitle.textContent = title;
    });
  });

  // Handle dynamically added approve buttons with event delegation or direct selection
  // Since we only have static ones for now, direct selection works:
  document.querySelectorAll('.chapter-approve-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const actionContainer = this.parentElement;
      actionContainer.innerHTML = `
        <svg class="chapter-approved-icon" width="20" height="20" viewBox="0 0 24 24" fill="#3b82f6">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      `;
    });
  });

  if (btnEditSaveContent) {
    btnEditSaveContent.addEventListener('click', () => {
      const isEditing = chapterContentTextarea.readOnly === false;
      if (isEditing) {
        chapterContentTextarea.readOnly = true;
        btnEditSaveContent.textContent = 'Edit';
        previewTextareaContainer.classList.remove('gradient-border-active');
        showToast('Chapter content saved successfully.', 'success');
      } else {
        chapterContentTextarea.readOnly = false;
        btnEditSaveContent.textContent = 'Save';
        previewTextareaContainer.classList.add('gradient-border-active');
        chapterContentTextarea.focus();
      }
    });
  }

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


  // --- 5. AI Outline Generation (Step 3) ---
  const sampleChapters = [
    { num: 1, title: 'The Awakening',        desc: 'Introduction of the protagonist and the inciting incident that changes everything.' },
    { num: 2, title: 'Into the Unknown',     desc: 'The hero ventures beyond familiar territory, encountering new allies and dangers.' },
    { num: 3, title: 'Rising Stakes',        desc: 'Complications arise, forcing difficult choices and revealing deeper motivations.' },
    { num: 4, title: 'The Turning Point',    desc: "A critical moment where the protagonist must decide how far they'll go." },
    { num: 5, title: 'Conflict & Revelation',desc: 'Long-hidden secrets come to light, recontextualizing everything that came before.' },
    { num: 6, title: 'Resolution',           desc: 'All threads converge as the story races toward its powerful conclusion.' }
  ];

  // Inject spin keyframe once
  const spinStyle = document.createElement('style');
  spinStyle.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(spinStyle);

  document.getElementById('btn-generate-outline').addEventListener('click', () => {
    const btn = document.getElementById('btn-generate-outline');
    btn.disabled = true;
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round" style="animation:spin 1s linear infinite;">
        <path d="M23 4 23 10 17 10"/><path d="M1 20 1 14 7 14"/>
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
      </svg>
      Generating...
    `;

    setTimeout(() => {
      const container = document.getElementById('outline-chapters');
      container.innerHTML = '';
      sampleChapters.forEach(ch => {
        const item = document.createElement('div');
        item.className = 'outline-chapter-item';
        item.innerHTML = `
          <div class="outline-chapter-num">${ch.num}</div>
          <div>
            <div class="outline-chapter-title">${ch.title}</div>
            <p class="outline-chapter-desc">${ch.desc}</p>
          </div>
        `;
        container.appendChild(item);
      });

      document.getElementById('outline-idle').style.display = 'none';
      document.getElementById('outline-generated').style.display = 'flex';
      showToast('Outline generated successfully!', 'success');

      btn.disabled = false;
      btn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
             stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3l1.88 5.76a1 1 0 0 0 .95.69h6.06l-4.91 3.57a1 1 0 0 0-.36 1.12L17.5 20
                   12 16.43 6.5 20l1.88-5.86a1 1 0 0 0-.36-1.12L3.11 9.45H9.17a1 1 0 0 0 .95-.69L12 3z"/>
        </svg>
        Generate Outline
      `;
    }, 1800);
  });


  // --- 6. File Drag & Drop / Upload Simulation ---
  const dragDropZone = document.getElementById('drag-drop-zone');
  const fileUploader = document.getElementById('file-uploader');
  const uploadEmptyState = document.getElementById('upload-empty-state');
  const uploadSuccessState = document.getElementById('upload-success-state');

  const defaultPreviewText = `# Chapter 1: Forgotten Faces\n\nDetective Maya Santos stared at the missing person report, her coffee growing cold. Another case, another vanished life. But this one was different—the victim had been found alive, physically unharmed, but with no memory of the past six months.\n\n"That makes twelve this year," her partner, Marcus, said, leaning over her desk. "All of them found in the woods outside the city. No signs of trauma, just... blank minds."\n\nMaya traced the name on the file. Jacob Thorne. A prominent neuroscientist. If Jacob couldn't remember what happened, who could? She closed the folder, resolving to interview Thorne before the trail went completely cold. The rain beat a steady rhythm against the window, matching the ticking clock in her chest.`;

  function handleFileSelected(file) {
    if (!file) return;
    showToast('Analyzing content...', 'info');
    setTimeout(() => {
      document.getElementById('display-file-name').textContent = file.name;
      const sizeKB = (file.size / 1024).toFixed(1);
      document.getElementById('display-file-size').textContent = `${sizeKB} KB • Ready to use`;
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          document.getElementById('preview-text-content').textContent = ev.target.result;
        };
        reader.readAsText(file);
      } else {
        document.getElementById('preview-text-content').textContent = defaultPreviewText;
      }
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

  dragDropZone.addEventListener('click', () => fileUploader.click());

  document.getElementById('btn-browse-files').addEventListener('click', (e) => {
    e.stopPropagation();
    fileUploader.click();
  });

  fileUploader.addEventListener('change', (e) => handleFileSelected(e.target.files[0]));

  ['dragenter', 'dragover'].forEach(ev => {
    dragDropZone.addEventListener(ev, (e) => {
      e.preventDefault(); e.stopPropagation();
      dragDropZone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(ev => {
    dragDropZone.addEventListener(ev, (e) => {
      e.preventDefault(); e.stopPropagation();
      dragDropZone.classList.remove('dragover');
    }, false);
  });

  dragDropZone.addEventListener('drop', (e) => handleFileSelected(e.dataTransfer.files[0]));


  // --- 7. Cover Designer ---
  let coverGenerated = false;

  const coverBgGradients = {
    minimalist:  'linear-gradient(160deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)',
    illustrated: 'linear-gradient(160deg, #1a0a2e 0%, #2d1b69 50%, #11001c 100%)',
    realistic:   'linear-gradient(160deg, #1a2a4a 0%, #0d1b2e 40%, #0a1520 100%)',
    vintage:     'linear-gradient(160deg, #2c1810 0%, #4a2c17 50%, #1a0e08 100%)',
    fantasy:     'linear-gradient(160deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
    modern:      'linear-gradient(160deg, #0a0a0a 0%, #1a1a1a 50%, #2d2d2d 100%)'
  };

  // Style button selection
  document.querySelectorAll('.cover-style-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cover-style-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (coverGenerated) {
        const style = btn.getAttribute('data-style');
        const bg = document.getElementById('book-cover-bg');
        if (bg) bg.style.background = coverBgGradients[style] || coverBgGradients.realistic;
      }
    });
  });

  function runGenerateCover() {
    const emptyBtn  = document.getElementById('btn-generate-book-cover-empty');
    const regenBtn  = document.getElementById('btn-regen-cover');
    const panel     = document.getElementById('cover-designer-panel');
    const panelVisible = panel && panel.style.display !== 'none';
    const activeBtn = panelVisible ? regenBtn : emptyBtn;

    if (activeBtn) { activeBtn.disabled = true; activeBtn.style.opacity = '0.7'; }
    showToast('Generating book cover...', 'info');

    setTimeout(() => {
      // Switch from empty state to designer panel
      document.getElementById('cover-empty-state').style.display = 'none';
      document.getElementById('cover-designer-panel').style.display = '';
      document.getElementById('cover-success-banner').style.display = 'flex';

      // Show generated preview, hide placeholder
      document.getElementById('cover-preview-empty').style.display = 'none';
      document.getElementById('cover-preview-generated').style.display = '';
      document.getElementById('btn-read-book').style.display = '';
      const hint = document.getElementById('cover-preview-hint');
      if (hint) hint.style.display = 'none';

      // Apply selected cover style gradient
      const activeStyleBtn = document.querySelector('.cover-style-btn.active');
      const style = activeStyleBtn ? activeStyleBtn.getAttribute('data-style') : 'realistic';
      const bg = document.getElementById('book-cover-bg');
      if (bg) bg.style.background = coverBgGradients[style] || coverBgGradients.realistic;

      coverGenerated = true;
      showToast('Book cover generated successfully!', 'success');
      if (activeBtn) { activeBtn.disabled = false; activeBtn.style.opacity = ''; }
    }, 2000);
  }

  document.getElementById('btn-generate-book-cover-empty').addEventListener('click', runGenerateCover);
  document.getElementById('btn-regen-cover').addEventListener('click', runGenerateCover);

  document.getElementById('btn-download-cover').addEventListener('click', () => {
    showToast('Cover download started!', 'success');
  });

  // "Read Book" button in cover designer preview → Book Ready
  document.getElementById('btn-read-book').addEventListener('click', () => {
    showView('book-ready', ['Dashboard', 'Home', 'Preview'], 'menu-my-books');
  });

  // "View Book" button (bottom of cover designer) → Book Ready
  document.getElementById('btn-cover-finish').addEventListener('click', () => {
    showView('book-ready', ['Dashboard', 'Home', 'Preview'], 'menu-my-books');
  });


  // --- 8. Book Ready – Overview Section Pagination ---
  const overviewSections = [
    {
      label: 'Section 1 of 4',
      text:  'In the year 2087, humanity stands at the precipice of a new era. Technology has evolved beyond recognition, and artificial intelligence has become an integral part of daily life. The story follows Dr. Elena Vasquez, a pioneering neuroscientist who discovers a way to merge human consciousness with digital networks. As Elena delves deeper into her research, she uncovers a conspiracy that threatens the very fabric of society. Powerful corporations seek to control this new technology, while underground resistance movements fight to keep human consciousness free from digital manipulation. The narrative explores themes of identity, freedom, and what it truly means to be human in an age where the line between organic and artificial intelligence becomes increasingly blurred.'
    },
    {
      label: 'Section 2 of 4',
      text:  "Chapter 4 plunges readers into the heart of the Digital Underground — a network of resistance fighters who have developed techniques to shield human minds from corporate hacking. Elena joins their cause, leveraging her neuroscience background to create defenses against the invasive CortexLink technology. Meanwhile, the antagonist Dominic Mercer, CEO of NeuroVeil Corp, accelerates his timeline. His vision: a world where consciousness is a licensed product, leased to individuals by the highest-bidding governments. Elena's work becomes a race against time as Mercer deploys his first mass synchronization event."
    },
    {
      label: 'Section 3 of 4',
      text:  "The story's midpoint delivers its most devastating blow: Elena's closest ally, Marcus, is discovered to have been a NeuroVeil informant all along. His betrayal forces Elena to question every decision she's made. But the revelation cuts both ways — Marcus, confronted with the true scope of Mercer's plan, switches sides in the eleventh hour. Together, they breach NeuroVeil's central data fortress, uncovering encrypted memories from the earliest victims of illegal consciousness harvesting — evidence of crimes so vast they could dismantle governments."
    },
    {
      label: 'Section 4 of 4',
      text:  "The climax unfolds in the Global Consciousness Summit, where world leaders are set to ratify the Digital Personhood Treaty — a document that would legitimize Mercer's control. Elena broadcasts the stolen memories globally, triggering a massive public awakening. The legal and moral fallout dismantles NeuroVeil's power structure overnight. In the aftermath, Elena helps draft the Consciousness Rights Charter, ensuring that no corporation can ever again claim ownership over human thought. The novel closes with a quiet scene — Elena watching a sunset, fully present, fully herself."
    }
  ];
  let currentOverviewSection = 0;

  function updateOverview(index) {
    const sec     = overviewSections[index];
    const content = document.getElementById('book-overview-content');
    const label   = document.getElementById('overview-section-label');
    const dots    = document.querySelectorAll('#overview-dots .dot');

    content.style.opacity = '0';
    content.style.transition = 'opacity 0.25s ease';
    setTimeout(() => {
      content.textContent = sec.text;
      label.textContent   = sec.label;
      content.style.opacity = '1';
      dots.forEach((d, i) => d.classList.toggle('active', i === index));
    }, 200);
  }

  document.getElementById('btn-overview-next').addEventListener('click', () => {
    currentOverviewSection = (currentOverviewSection + 1) % overviewSections.length;
    updateOverview(currentOverviewSection);
  });

  document.getElementById('btn-overview-prev').addEventListener('click', () => {
    currentOverviewSection = (currentOverviewSection - 1 + overviewSections.length) % overviewSections.length;
    updateOverview(currentOverviewSection);
  });

  // Download buttons
  ['dl-pdf', 'dl-epub', 'dl-docx'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', () => {
        const fmt = id.split('-')[1].toUpperCase();
        showToast(`Downloading ${fmt} file...`, 'success');
      });
    }
  });

  // "Generate Cover" CTA from Book Ready → Cover Designer
  const goToCoverBtn = document.getElementById('btn-go-to-cover-from-ready');
  if (goToCoverBtn) {
    goToCoverBtn.addEventListener('click', () => openCoverDesigner());
  }


  // --- 9. Toast Notification Helper ---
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
      font-family: 'Inter', sans-serif;
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // --- 10. My Books & Book Preview Logic ---
  const booksData = [
    {
      id: 1,
      title: "Self Help Guide",
      author: "Christiana Bini-okoh",
      genre: "Self Help",
      status: "Complete",
      desc: "A heartwarming story of love and discovery...",
      pages: 189,
      chapters: 15,
      coverClass: "mockup-self-help"
    },
    {
      id: 2,
      title: "ESTATCS SACK",
      author: "Alex Mercer",
      genre: "Science Fiction",
      status: "Complete",
      desc: "A gripping space journey filled with cosmic events...",
      pages: 189,
      chapters: 15,
      coverClass: "mockup-estatcs"
    },
    {
      id: 3,
      title: "Self Help Guide",
      author: "Christiana Bini-okoh",
      genre: "Self Help",
      status: "In Progress",
      desc: "A heartwarming story of love and discovery...",
      pages: 189,
      chapters: 15,
      coverClass: "placeholder-cover"
    },
    {
      id: 4,
      title: "How to Cook Everything",
      author: "Mark Bittman",
      genre: "Culinary",
      status: "Complete",
      desc: "The ultimate guide to simple and delicious home cooking...",
      pages: 189,
      chapters: 15,
      coverClass: "mockup-cook"
    },
    {
      id: 5,
      title: "Self Help Guide",
      author: "Christiana Bini-okoh",
      genre: "Self Help",
      status: "In Progress",
      desc: "A heartwarming story of love and discovery...",
      pages: 189,
      chapters: 15,
      coverClass: "placeholder-cover"
    },
    {
      id: 6,
      title: "A MILLION TO ONE",
      author: "Tony",
      genre: "Fiction",
      status: "Complete",
      desc: "The second book in the fascinating Fasano Trilogy...",
      pages: 189,
      chapters: 15,
      coverClass: "mockup-million"
    },
    {
      id: 7,
      title: "GET OUT OF MY HEAD",
      author: "Coni Knepper",
      genre: "Psychology",
      status: "Complete",
      desc: "Replace internal struggle with knowing the voice of truth.",
      pages: 189,
      chapters: 15,
      coverClass: "mockup-head"
    },
    {
      id: 8,
      title: "Self Help Guide",
      author: "Christiana Bini-okoh",
      genre: "Self Help",
      status: "In Progress",
      desc: "A heartwarming story of love and discovery...",
      pages: 189,
      chapters: 15,
      coverClass: "placeholder-cover"
    }
  ];

  const previewTitle = document.getElementById('preview-reader-title');
  const previewAuthor = document.querySelector('#view-preview-book .reader-author');
  const previewGenreBadge = document.querySelector('#view-preview-book .tag-badge');
  const previewDesc = document.getElementById('preview-sidebar-desc');
  const previewPages = document.getElementById('preview-sidebar-pages');
  const previewChapters = document.getElementById('preview-sidebar-chapters');
  const previewCoverWrapper = document.getElementById('preview-sidebar-cover-wrapper');

  // Book card click events
  document.querySelectorAll('.books-grid .book-card').forEach(card => {
    card.addEventListener('click', () => {
      const bookId = parseInt(card.getAttribute('data-book-id'));
      const book = booksData.find(b => b.id === bookId);
      if (book) {
        // Populate preview details
        previewTitle.textContent = book.title;
        previewAuthor.textContent = book.author;
        previewGenreBadge.textContent = book.genre;
        previewDesc.textContent = book.desc;
        previewPages.textContent = book.pages;
        previewChapters.textContent = book.chapters;

        // Set sidebar cover mockup
        if (book.coverClass === 'placeholder-cover') {
          previewCoverWrapper.innerHTML = `
            <div class="placeholder-cover-sidebar">
                <div class="no-cover-yet">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                        <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                    <span>No cover yet</span>
                </div>
            </div>
          `;
        } else {
          let coverHTML = '';
          if (book.coverClass === 'mockup-self-help') {
            coverHTML = `
              <div class="book-cover-mockup mockup-self-help">
                  <div class="book-cover-inner">
                      <div class="book-cover-bg"></div>
                      <div class="book-cover-text-overlay">
                          <div class="book-cover-subtitle-top">PROFESSIONAL</div>
                          <div class="book-cover-main-title">SELF-HELP SED BVILLP</div>
                          <div class="book-cover-tagline">Achieve Success Today and Thrive in the Everchanging Business landscape</div>
                      </div>
                  </div>
              </div>
            `;
          } else if (book.coverClass === 'mockup-estatcs') {
            coverHTML = `
              <div class="book-cover-mockup mockup-estatcs">
                  <div class="book-cover-inner">
                      <div class="book-cover-bg"></div>
                      <div class="book-cover-text-overlay">
                          <div class="book-cover-main-title">ESTATCS SACK</div>
                      </div>
                  </div>
              </div>
            `;
          } else if (book.coverClass === 'mockup-cook') {
            coverHTML = `
              <div class="book-cover-mockup mockup-cook">
                  <div class="book-cover-inner">
                      <div class="book-cover-bg"></div>
                      <div class="book-cover-text-overlay">
                          <div class="book-cover-header-top">COMPLETELY REVISED TWENTIETH EDITION</div>
                          <div class="book-cover-main-title">How to Cook Everything</div>
                          <div class="book-cover-tagline">Over 2,000 Recipes, Tips & Techniques for you to try!</div>
                      </div>
                  </div>
              </div>
            `;
          } else if (book.coverClass === 'mockup-million') {
            coverHTML = `
              <div class="book-cover-mockup mockup-million">
                  <div class="book-cover-inner">
                      <div class="book-cover-bg"></div>
                      <div class="book-cover-text-overlay">
                          <div class="book-cover-main-title">A MILLION TO ONE</div>
                          <div class="book-cover-tagline">THE FASANO TRILOGY • BOOK TWO</div>
                          <div class="book-cover-author">TONY</div>
                      </div>
                  </div>
              </div>
            `;
          } else if (book.coverClass === 'mockup-head') {
            coverHTML = `
              <div class="book-cover-mockup mockup-head">
                  <div class="book-cover-inner">
                      <div class="book-cover-bg"></div>
                      <div class="book-cover-text-overlay">
                          <div class="book-cover-main-title">GET OUT OF MY HEAD</div>
                          <div class="book-cover-author">CONI KNEPPER</div>
                      </div>
                  </div>
              </div>
            `;
          }
          previewCoverWrapper.innerHTML = coverHTML;
        }

        // Initialize preview chapter state
        previewChapterNum = 1;
        totalChaptersVal = book.chapters;
        updatePreviewReader();

        // Navigate to preview
        showView('preview-book', ['Dashboard', 'Home', 'Preview Book'], 'menu-my-books');
      }
    });
  });

  // Back from preview to my books
  const backToBooksBtn = document.getElementById('btn-back-to-books');
  if (backToBooksBtn) {
    backToBooksBtn.addEventListener('click', () => {
      showView('my-books', ['Dashboard', 'Home', 'My Books'], 'menu-my-books');
    });
  }

  // "+ Create New Book" button on My Books grid
  const createBookGridBtn = document.getElementById('btn-create-book-grid');
  if (createBookGridBtn) {
    createBookGridBtn.addEventListener('click', () => {
      startCreateBookFlow();
    });
  }

  // Font Resizing Logic
  let readerFontSize = 16;
  const fontDecBtn = document.getElementById('btn-font-dec');
  const fontIncBtn = document.getElementById('btn-font-inc');
  const fontSizeValSpan = document.getElementById('font-size-val');
  const readerTextBody = document.getElementById('reader-text-body');

  if (fontDecBtn && fontIncBtn && fontSizeValSpan && readerTextBody) {
    fontDecBtn.addEventListener('click', () => {
      if (readerFontSize > 12) {
        readerFontSize -= 2;
        fontSizeValSpan.textContent = readerFontSize;
        readerTextBody.style.fontSize = `${readerFontSize}px`;
      }
    });

    fontIncBtn.addEventListener('click', () => {
      if (readerFontSize < 24) {
        readerFontSize += 2;
        fontSizeValSpan.textContent = readerFontSize;
        readerTextBody.style.fontSize = `${readerFontSize}px`;
      }
    });
  }

  // Chapter Navigation logic in Preview
  let previewChapterNum = 1;
  let totalChaptersVal = 12;
  const reactChapters = [
    { title: "Getting Started with React", text: "<p>React has revolutionized the way we build user interfaces, making it possible to create complex, interactive applications with greater ease and maintainability than ever before. At its core, React is about components—reusable pieces of UI that encapsulate their own state and logic. This component-based architecture allows developers to build applications that are both scalable and maintainable.</p><p>In this comprehensive guide, we'll start from the very beginning, assuming no prior knowledge of React. You'll learn the fundamental concepts that make React so powerful: JSX, components, props, state, and the component lifecycle. But we won't stop at the basics. By the end of this book, you'll understand advanced concepts like hooks, context, and performance optimization. You'll be able to build real-world applications that are both beautiful and functional. The journey from React beginner to proficient developer is challenging but incredibly rewarding. Let's begin by setting up your development environment and writing your first React component.</p>" },
    { title: "The Virtual DOM & Reconciliation", text: "<p>One of the key innovations that makes React so fast is the Virtual DOM. Instead of interacting with the browser's DOM directly, which is a slow and expensive operation, React builds a lightweight, in-memory representation of the DOM. When state changes, React recalculates the virtual representation and compares it with the previous version.</p><p>This comparison process is called reconciliation. React uses a highly optimized diffing algorithm to determine exactly which parts of the real DOM need to be updated. It then updates only those specific nodes, minimizing layout recalculations and rendering cycles. This makes your UI feel extremely responsive, even when handling complex data updates in real time.</p>" },
    { title: "JSX and Element Rendering", text: "<p>JSX is a syntax extension to JavaScript that allows you to write HTML-like structures directly inside your JavaScript files. While it might look like HTML at first glance, it is actually transpiled into standard JavaScript functions (specifically, React.createElement calls).</p><p>JSX makes your code more readable and expressive. It also helps prevent Cross-Site Scripting (XSS) attacks by escaping any values embedded in JSX templates before rendering them. In this chapter, we will learn how to embed JavaScript expressions in JSX, how to render elements conditionally, and how to work with lists and keys to build dynamic grids and lists.</p>" },
    { title: "Function Components & Props", text: "<p>Components are the building blocks of any React application. In modern React, components are written as JavaScript functions. A function component is simply a function that accepts an object of inputs (known as props) and returns JSX describing what should appear on the screen.</p><p>Props are read-only and allow you to pass data down from parent components to child components. This unidirectional data flow makes applications easy to reason about and debug. In this chapter, we'll build a reusable library of UI components, exploring props destructuring, default prop values, and children props.</p>" }
  ];

  const prevChapterBtn = document.getElementById('btn-prev-chapter');
  const nextChapterBtn = document.getElementById('btn-next-chapter');
  const readerProgressText = document.getElementById('reader-progress-text');
  const readerProgressFill = document.getElementById('reader-progress-fill');
  const readerChapterBadge = document.querySelector('#view-preview-book .reader-chapter-badge');
  const readerChapterTitle = document.getElementById('reader-chapter-title');
  const readerTextBodyEl = document.getElementById('reader-text-body');
  const footerChapterLabel = document.getElementById('reader-footer-chapter-label');

  function updatePreviewReader() {
    // Update labels and progress
    const progressPct = Math.round((previewChapterNum / totalChaptersVal) * 100);
    readerProgressText.textContent = `${progressPct}% • Chapter ${previewChapterNum} of ${totalChaptersVal}`;
    readerProgressFill.style.width = `${progressPct}%`;
    readerChapterBadge.textContent = `Chapter ${previewChapterNum}`;
    footerChapterLabel.textContent = `Chapter ${previewChapterNum} of ${totalChaptersVal}`;

    // Get chapter content or generate default
    const chapterData = reactChapters[previewChapterNum - 1] || {
      title: `Chapter ${previewChapterNum}: Deep Dive Topics`,
      text: `<p>In this chapter, we explore advanced methodologies, patterns, and performance considerations for this section of the book. As developers scaling up their projects, understanding these core concepts is vital for designing robust and efficient applications.</p><p>We will examine real-world use cases, review code patterns, and outline best practices. By working through the examples, you will build a strong intuitive understanding of how to implement these patterns in your own systems.</p>`
    };

    readerChapterTitle.textContent = chapterData.title;
    readerTextBodyEl.innerHTML = chapterData.text;

    // Enable/disable navigation buttons
    prevChapterBtn.disabled = previewChapterNum === 1;
    nextChapterBtn.disabled = previewChapterNum === totalChaptersVal;
  }

  if (prevChapterBtn && nextChapterBtn) {
    prevChapterBtn.addEventListener('click', () => {
      if (previewChapterNum > 1) {
        previewChapterNum--;
        updatePreviewReader();
        document.getElementById('reader-content-pane').scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    nextChapterBtn.addEventListener('click', () => {
      if (previewChapterNum < totalChaptersVal) {
        previewChapterNum++;
        updatePreviewReader();
        document.getElementById('reader-content-pane').scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // --- 11. Profile Settings View Logic ---
  const profileForm = document.getElementById('profile-form');
  const profileAvatarInitials = document.getElementById('profile-avatar-initials');
  const profileUserName = document.getElementById('profile-user-name');
  const profileUserEmail = document.getElementById('profile-user-email');

  function setupProfileData() {
    const user = JSON.parse(localStorage.getItem('currentUser')) || { name: "Jane Doe", email: "jane.doe@email.com" };
    
    // Split names
    const parts = user.name.split(' ');
    const firstName = parts[0] || "";
    const lastName = parts.slice(1).join(' ') || "";

    document.getElementById('profile-full-name').value = firstName;
    document.getElementById('profile-last-name').value = lastName;
    document.getElementById('profile-email').value = user.email;

    // Fill telephone and bio if they exist in localStorage or set defaults
    document.getElementById('profile-phone').value = user.phone || "+2348144684437";
    document.getElementById('profile-bio').value = user.bio || "";

    // Set avatar initials
    const initials = (firstName.charAt(0) + (lastName.charAt(0) || "")).toUpperCase();
    profileAvatarInitials.textContent = initials || "JD";
    profileUserName.textContent = user.name;
    profileUserEmail.textContent = user.email;
  }

  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const firstName = document.getElementById('profile-full-name').value.trim();
      const lastName = document.getElementById('profile-last-name').value.trim();
      const email = document.getElementById('profile-email').value.trim();
      const phone = document.getElementById('profile-phone').value.trim();
      const bio = document.getElementById('profile-bio').value.trim();

      const fullName = `${firstName} ${lastName}`.trim();

      // Update current user
      const user = JSON.parse(localStorage.getItem('currentUser')) || {};
      user.name = fullName;
      user.email = email;
      user.phone = phone;
      user.bio = bio;

      localStorage.setItem('currentUser', JSON.stringify(user));

      // Refresh layout views
      setupProfileData();

      // Dynamically update header greeting in home view if it's there
      const hTitle = document.querySelector('.home-hero .hero-title');
      if (hTitle && firstName) {
        hTitle.textContent = `Ready to Write, ${firstName}?`;
      }

      showToast('Profile updated successfully!', 'success');
    });
  }

});

