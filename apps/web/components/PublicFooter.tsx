import React from 'react';

export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="container">
        <p>&copy; {new Date().getFullYear()} Vemtap. All rights reserved.</p>
      </div>
    </footer>
  );
}
