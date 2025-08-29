import '../asset/CSS_main/main.css';

function Footer({ onButtonClick, buttonText }) {
  return (
    <div className="footer-container">
      <div></div>
      <button onClick={onButtonClick} className="open-form-button-footer">
        {buttonText || ""}
      </button>
      <div></div>
    </div>
  );
}

export default Footer;