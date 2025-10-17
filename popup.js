// Initialize the toggle functionality
let isShowing = false;

// Update button text and style based on state
function updateButtonState() {
  const button = document.getElementById("toggleBtn");
  const statusText = document.getElementById("statusText");
  
  if (isShowing) {
    button.textContent = "Sembunyikan";
    button.style.backgroundColor = "#e74c3c";
    statusText.textContent = "Elemen tersembunyi sedang ditampilkan";
  } else {
    button.textContent = "Tampilkan";
    button.style.backgroundColor = "#00b894";
    statusText.textContent = "Klik untuk menampilkan elemen tersembunyi";
  }
}

// Toggle hidden elements
function toggleHiddenElements() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.scripting.executeScript({
      target: { tabId: tabs[0].id },
      func: () => {
        // Initialize global variables if not exists
        if (typeof window.originalDisplays === 'undefined') {
          window.originalDisplays = new Map();
          window.isShowing = false;
        }
        
        const elements = document.querySelectorAll('[style*="display:none"]');
        
        if (elements.length === 0) {
          alert("❌ Tidak ada elemen tersembunyi yang ditemukan!");
          return;
        }

        elements.forEach((el) => {
          const computedStyle = window.getComputedStyle(el);
          const currentDisplay = computedStyle.display;
          
          if (currentDisplay === 'none') {
            // Store original display value and show element
            let originalDisplay = 'block';
            if (el.tagName === 'TD') {
              originalDisplay = 'table-cell';
            } else if (['SPAN', 'A', 'IMG'].includes(el.tagName)) {
              originalDisplay = 'inline';
            }
            
            window.originalDisplays.set(el, originalDisplay);
            el.style.display = originalDisplay;
            el.setAttribute('data-originally-hidden', 'true');
          } else if (el.getAttribute('data-originally-hidden') === 'true') {
            // Hide element that was originally hidden
            el.style.display = 'none';
          }
        });
        
        // Toggle state
        window.isShowing = !window.isShowing;
        
        // Send message back to popup
        chrome.runtime.sendMessage({ 
          action: 'toggleComplete', 
          isShowing: window.isShowing,
          elementCount: elements.length 
        });
      }
    });
  });
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggleComplete') {
    isShowing = message.isShowing;
    updateButtonState();
    
    // Show notification
    const notification = document.getElementById("notification");
    const status = isShowing ? "ditampilkan" : "disembunyikan";
    notification.textContent = `🎉 ${message.elementCount} elemen tersembunyi telah ${status}!`;
    notification.style.display = "block";
    
    setTimeout(() => {
      notification.style.display = "none";
    }, 3000);
  }
});

// Add event listener to toggle button
document.getElementById("toggleBtn").addEventListener("click", toggleHiddenElements);

// Initialize button state
updateButtonState();
  