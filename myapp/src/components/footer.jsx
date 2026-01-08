import React from "react";
import '../styles/Footer.css';



export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
       

        {/* Footer Links */}
        <div className="footer-links">
          <div>
            <h4>Product</h4>
            <ul>
              <li><a href="#">Download</a></li>
              <li><a href="#">Nitro</a></li>
              <li><a href="#">Status</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="/about">About</a></li>
              <li><a href="#">Jobs</a></li>
              <li><a href="#">Branding</a></li>
              <li><a href="#">Newsroom</a></li>
            </ul>
          </div>
          <div>
            <h4>Resources</h4>
            <ul>
              <li><a href="#">College</a></li>
              <li><a href="#">Support</a></li>
              <li><a href="#">Safety</a></li>
              <li><a href="#">Blog</a></li>
              <li><a href="#">Feedback</a></li>
              <li><a href="#">Developers</a></li>
              <li><a href="#">StreamKit</a></li>
            </ul>
          </div>
          <div>
            <h4>Policies</h4>
            <ul>
              <li><a href="#">Terms</a></li>
              <li><a href="#">Privacy</a></li>
              <li><a href="#">Cookie Settings</a></li>
              <li><a href="#">Guidelines</a></li>
              <li><a href="#">Acknowledgements</a></li>
              <li><a href="#">Licenses</a></li>
              <li><a href="#">Moderation</a></li>
            </ul>
          </div>
        </div>

        
      </div>
    </footer>
  );
}
