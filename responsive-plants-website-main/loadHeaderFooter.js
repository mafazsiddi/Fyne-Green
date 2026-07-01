// loadHeaderFooter.js
document.addEventListener("DOMContentLoaded", function () {
    // Load Header
    fetch("header.html")
      .then(response => response.text())
      .then(data => {
        document.getElementById("header-container").innerHTML = data;
        // Optionally, reinitialize header-specific JS (like nav toggle, cart, theme) here if needed.
      })
      .catch(error => console.error("Error loading header:", error));
  
    // Load Footer
    fetch("footer.html")
      .then(response => response.text())
      .then(data => {
        document.getElementById("footer-container").innerHTML = data;
      })
      .catch(error => console.error("Error loading footer:", error));
  });
  