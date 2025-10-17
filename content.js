// Store original display values for toggle functionality
let originalDisplays = new Map();
let isShowing = false;

chrome.action.onClicked.addListener((tab) => {
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      // This function will be injected into the page
      if (typeof window.toggleHiddenElements === 'undefined') {
        window.toggleHiddenElements = function() {
          const elements = document.querySelectorAll('[style*="display:none"]');
          
          if (elements.length === 0) {
            alert("❌ Tidak ada elemen tersembunyi yang ditemukan!");
            return;
          }

          elements.forEach((el) => {
            if (!window.originalDisplays) {
              window.originalDisplays = new Map();
            }
            
            const computedStyle = window.getComputedStyle(el);
            const currentDisplay = computedStyle.display;
            
            if (currentDisplay === 'none') {
              // Store original display value
              let originalDisplay = 'block';
              if (el.tagName === 'TD') {
                originalDisplay = 'table-cell';
              } else if (['SPAN', 'A', 'IMG'].includes(el.tagName)) {
                originalDisplay = 'inline';
              }
              
              window.originalDisplays.set(el, originalDisplay);
              el.style.display = originalDisplay;
            } else {
              // Restore original display
              const originalDisplay = window.originalDisplays.get(el) || 'none';
              el.style.display = 'none';
            }
          });
          
          // Toggle state
          window.isShowing = !window.isShowing;
          
          // Visual feedback
          const status = window.isShowing ? "ditampilkan" : "disembunyikan";
          alert(`🎉 Elemen tersembunyi telah ${status}!`);
        };
      }
      
      // Call the toggle function
      window.toggleHiddenElements();
    }
  });
});
  