/* ==========================================
   Bookcraft.ai Interactive Logic
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- A. Authentication & Session Management ---
  const path = window.location.pathname;
  const isAuthPage = path.endsWith('signin.html') || 
                     path.endsWith('create-account.html') || 
                     path.endsWith('reset-password.html') || 
                     path.endsWith('confirm-reset.html');
  const isLandingPage = path.endsWith('index.html') || path.endsWith('/') || path.split('/').pop() === '';
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));

  // Redirect logged-in users away from auth pages
  if (currentUser && isAuthPage) {
    window.location.href = 'dashboard.html';
    return;
  }

  // Dynamic Navigation Updates on index.html
  if (currentUser && isLandingPage) {
    const authButtons = document.querySelector('.auth-buttons');
    if (authButtons) {
      authButtons.innerHTML = `
        <a href="dashboard.html" class="btn-signup" id="btn-dashboard">Dashboard</a>
        <a href="#" class="btn-login" id="btn-logout-landing">Logout</a>
      `;
      
      const logoutBtn = document.getElementById('btn-logout-landing');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
          e.preventDefault();
          localStorage.removeItem('currentUser');
          showToast('Logged out successfully!', 'success');
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        });
      }
    }

    // Update Hero Actions & CTA Buttons
    const startWritingBtn = document.getElementById('btn-start-writing');
    if (startWritingBtn) {
      startWritingBtn.setAttribute('href', 'dashboard.html');
      startWritingBtn.textContent = 'Go to Dashboard';
    }

    const ctaBottomBtn = document.getElementById('btn-cta-bottom');
    if (ctaBottomBtn) {
      ctaBottomBtn.setAttribute('href', 'dashboard.html');
      ctaBottomBtn.textContent = 'Go to Dashboard';
    }
  }

  // 1. Sticky Header Scroll Effect
  const header = document.getElementById('main-header');
  if (header) {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check on init
  }

  // 2. FAQ Accordion Functionality
  const faqItems = document.querySelectorAll('.faq-item');
  
  // Set initial height for pre-opened items (Item 3 is active by default)
  faqItems.forEach(item => {
    const content = item.querySelector('.faq-content');
    if (item.classList.contains('active')) {
      content.style.maxHeight = content.scrollHeight + 'px';
    }
  });

  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');

    trigger.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close other accordion items (optional, matches standard accordion behavior)
      faqItems.forEach(otherItem => {
        if (otherItem !== item && otherItem.classList.contains('active')) {
          otherItem.classList.remove('active');
          const otherTrigger = otherItem.querySelector('.faq-trigger');
          const otherContent = otherItem.querySelector('.faq-content');
          otherTrigger.setAttribute('aria-expanded', 'false');
          otherContent.style.maxHeight = '0px';
        }
      });

      // Toggle current item
      if (isActive) {
        item.classList.remove('active');
        trigger.setAttribute('aria-expanded', 'false');
        content.style.maxHeight = '0px';
      } else {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });

    // Handle window resize to recalculate active scrollHeight
    window.addEventListener('resize', () => {
      if (item.classList.contains('active')) {
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });
  });

  // 3. Mouse Spotlight Glow for Glassmorphic Hero Cards
  const heroCards = document.querySelectorAll('.hero-card');
  heroCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${y}px`);
    });
  });

  // 4. Scroll Spy Navigation Highlight
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  const scrollSpy = () => {
    let currentSectionId = 'hero';
    const scrollPosition = window.scrollY + 200; // Offset for header height

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  };
  
  window.addEventListener('scroll', scrollSpy);
  scrollSpy(); // Initial run

  // 5. Auth Form Interactivity
  const authForms = document.querySelectorAll('.auth-form');
  authForms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Password match validation for signup / confirm reset
      const password = form.querySelector('#signup-password, #new-password');
      const confirm = form.querySelector('#confirm-password, #confirm-new-password');
      if (password && confirm && password.value !== confirm.value) {
        showToast('Passwords do not match', 'error');
        return;
      }

      // Terms checkbox validation (if present)
      const terms = form.querySelector('#terms');
      if (terms && !terms.checked) {
        showToast('Please agree to the Terms of Service', 'error');
        return;
      }

      const btn = form.querySelector('.submit-button');
      const originalText = btn.innerHTML;
      btn.innerHTML = 'Processing...';
      btn.disabled = true;

      setTimeout(() => {
        const formId = form.getAttribute('id');
        
        if (formId === 'signin-form') {
          const emailVal = form.querySelector('#email').value.trim();
          const passwordVal = form.querySelector('#password').value.trim();
          
          // Get registered users
          const users = JSON.parse(localStorage.getItem('users')) || [];
          const matchedUser = users.find(u => u.email.toLowerCase() === emailVal.toLowerCase() && u.password === passwordVal);
          
          // Fallback credentials
          const isDemo = emailVal.toLowerCase() === 'demo@bookcraft.ai' && passwordVal === 'password';
          
          if (matchedUser || isDemo) {
            const sessionUser = matchedUser ? { name: matchedUser.name, email: matchedUser.email } : { name: 'Demo Author', email: 'demo@bookcraft.ai' };
            localStorage.setItem('currentUser', JSON.stringify(sessionUser));
            
            btn.innerHTML = originalText;
            btn.disabled = false;
            showToast('Signed in successfully!', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
          } else {
            showToast('Invalid email or password', 'error');
            btn.innerHTML = originalText;
            btn.disabled = false;
          }
          
        } else if (formId === 'create-account-form') {
          const fullnameVal = form.querySelector('#fullname').value.trim();
          const emailVal = form.querySelector('#signup-email').value.trim();
          const passwordVal = form.querySelector('#signup-password').value.trim();
          
          const users = JSON.parse(localStorage.getItem('users')) || [];
          const emailExists = users.some(u => u.email.toLowerCase() === emailVal.toLowerCase()) || emailVal.toLowerCase() === 'demo@bookcraft.ai';
          
          if (emailExists) {
            showToast('An account with this email already exists', 'error');
            btn.innerHTML = originalText;
            btn.disabled = false;
          } else {
            // Register new user
            const newUser = { name: fullnameVal, email: emailVal, password: passwordVal };
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            
            // Login user
            localStorage.setItem('currentUser', JSON.stringify({ name: fullnameVal, email: emailVal }));
            
            btn.innerHTML = originalText;
            btn.disabled = false;
            showToast('Account created successfully!', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
          }
          
        } else if (formId === 'reset-password-form') {
          btn.innerHTML = originalText;
          btn.disabled = false;
          showToast('Password reset link sent to your email!', 'success');
          setTimeout(() => { window.location.href = 'signin.html'; }, 1500);
        } else if (formId === 'confirm-reset-form') {
          btn.innerHTML = originalText;
          btn.disabled = false;
          showToast('Password reset successfully!', 'success');
          setTimeout(() => { window.location.href = 'signin.html'; }, 1500);
        } else {
          btn.innerHTML = originalText;
          btn.disabled = false;
          showToast('Action completed!', 'success');
        }
      }, 1200);
    });
  });

  // 6. Password Visibility Toggle
  const passwordToggles = document.querySelectorAll('.password-toggle');
  passwordToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const input = toggle.previousElementSibling;
      if (!input || input.tagName !== 'INPUT') return;
      
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      
      // Update eye icon SVG between visible and slashed (hidden) states
      if (isPassword) {
        toggle.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="eye-icon">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
          </svg>
        `;
      } else {
        toggle.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="eye-icon">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
        `;
      }
    });
  });

  function showToast(message, type = 'info') {
    const existing = document.querySelector('.auth-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'auth-toast';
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
      font-family: 'Inter', sans-serif; font-size: 0.9rem; font-weight: 500;
      box-shadow: 0 8px 30px rgba(0,0,0,0.3); z-index: 9999;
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

  // 6. Smooth Scroll for Anchor Links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId.startsWith('#')) {
        e.preventDefault();
        try {
          const targetSection = document.querySelector(targetId);
          if (targetSection) {
            const offsetPosition = targetSection.offsetTop - 80; // Header offset
            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        } catch (err) {
          console.error("Invalid selector:", targetId, err);
        }
      }
    });
  });

  // --- 7. Social Auth (Google & Facebook) Simulated Flows ---
  const googleBtn = document.getElementById('google-btn');
  const facebookBtn = document.getElementById('facebook-btn');

  // Helper: close any existing social overlay
  function closeSocialOverlay() {
    const existing = document.querySelector('.social-auth-overlay');
    if (existing) {
      existing.style.opacity = '0';
      existing.style.transition = 'opacity 0.2s ease';
      setTimeout(() => existing.remove(), 200);
    }
  }

  // Helper: complete social login
  function completeSocialLogin(name, email, provider) {
    const sessionUser = { name, email, provider };
    // Also register in users list so they can sign in later
    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (!users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      users.push({ name, email, password: 'social-auth' });
      localStorage.setItem('users', JSON.stringify(users));
    }
    localStorage.setItem('currentUser', JSON.stringify(sessionUser));
    showToast(`Signed in as ${name}`, 'success');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1200);
  }

  // Helper: show loading state in modal
  function showModalLoading(modal, providerName) {
    modal.innerHTML = `
      <div class="social-auth-loading">
        <div class="social-auth-spinner"></div>
        <span class="social-auth-loading-text">Signing in with ${providerName}...</span>
      </div>
    `;
  }

  // --- Google Sign-In ---
  if (googleBtn) {
    googleBtn.addEventListener('click', () => {
      const overlay = document.createElement('div');
      overlay.className = 'social-auth-overlay';
      overlay.innerHTML = `
        <div class="social-auth-modal">
          <div class="social-auth-modal-header">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            <span class="social-auth-modal-title">Sign in with Google</span>
          </div>
          <p class="social-auth-modal-subtitle">Choose an account to continue to Bookcraft.ai</p>
          <ul class="social-auth-accounts">
            <li class="social-auth-account-item" data-name="Christiana Bini-okoh" data-email="christiana@gmail.com">
              <div class="social-auth-account-avatar" style="background: linear-gradient(135deg, #C084FC, #DB2777);">CB</div>
              <div class="social-auth-account-info">
                <div class="social-auth-account-name">Christiana Bini-okoh</div>
                <div class="social-auth-account-email">christiana@gmail.com</div>
              </div>
              <svg class="social-auth-account-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </li>
            <li class="social-auth-account-item" data-name="Jane Author" data-email="jane.author@gmail.com">
              <div class="social-auth-account-avatar" style="background: linear-gradient(135deg, #3b82f6, #06b6d4);">JA</div>
              <div class="social-auth-account-info">
                <div class="social-auth-account-name">Jane Author</div>
                <div class="social-auth-account-email">jane.author@gmail.com</div>
              </div>
              <svg class="social-auth-account-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </li>
            <li class="social-auth-account-item" data-name="Demo Writer" data-email="demo.writer@gmail.com">
              <div class="social-auth-account-avatar" style="background: linear-gradient(135deg, #10b981, #059669);">DW</div>
              <div class="social-auth-account-info">
                <div class="social-auth-account-name">Demo Writer</div>
                <div class="social-auth-account-email">demo.writer@gmail.com</div>
              </div>
              <svg class="social-auth-account-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </li>
          </ul>
          <button class="social-auth-cancel" id="google-cancel">Cancel</button>
        </div>
      `;
      document.body.appendChild(overlay);

      // Close on overlay background click
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeSocialOverlay();
      });

      // Cancel button
      document.getElementById('google-cancel').addEventListener('click', closeSocialOverlay);

      // Account item clicks
      overlay.querySelectorAll('.social-auth-account-item').forEach(item => {
        item.addEventListener('click', () => {
          const name = item.getAttribute('data-name');
          const email = item.getAttribute('data-email');
          const modal = overlay.querySelector('.social-auth-modal');
          showModalLoading(modal, 'Google');
          setTimeout(() => {
            closeSocialOverlay();
            completeSocialLogin(name, email, 'google');
          }, 1500);
        });
      });
    });
  }

  // --- Facebook Sign-In ---
  if (facebookBtn) {
    facebookBtn.addEventListener('click', () => {
      const overlay = document.createElement('div');
      overlay.className = 'social-auth-overlay';
      overlay.innerHTML = `
        <div class="social-auth-modal">
          <div class="social-auth-modal-header">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="#1877F2"/>
            </svg>
            <span class="social-auth-modal-title">Continue with Facebook</span>
          </div>
          <p class="social-auth-modal-subtitle">Bookcraft.ai wants to use your Facebook account</p>
          <button class="social-auth-fb-btn" id="fb-continue-btn">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="white"/>
            </svg>
            Continue as Christiana
          </button>
          <button class="social-auth-cancel" id="fb-cancel">Cancel</button>
        </div>
      `;
      document.body.appendChild(overlay);

      // Close on overlay background click
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeSocialOverlay();
      });

      // Cancel button
      document.getElementById('fb-cancel').addEventListener('click', closeSocialOverlay);

      // Continue button
      document.getElementById('fb-continue-btn').addEventListener('click', () => {
        const modal = overlay.querySelector('.social-auth-modal');
        showModalLoading(modal, 'Facebook');
        setTimeout(() => {
          closeSocialOverlay();
          completeSocialLogin('Christiana Bini-okoh', 'christiana@facebook.com', 'facebook');
        }, 1500);
      });
    });
  }

});
