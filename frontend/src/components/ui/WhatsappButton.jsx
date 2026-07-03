import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';

export default function WhatsAppButton() {
  const phoneNumber = '254701292368'; // Replace with your actual WhatsApp number
  const message = 'Hello Mwajo Electronics! I have a question about your products.';
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        backgroundColor: '#25D366',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '32px',
        boxShadow: '0 4px 16px rgba(37, 211, 102, 0.4)',
        zIndex: 999,
        transition: 'all 0.3s ease',
        textDecoration: 'none'
      }}
      onMouseEnter={e => {
        e.target.style.transform = 'scale(1.1)';
        e.target.style.boxShadow = '0 6px 24px rgba(37, 211, 102, 0.6)';
      }}
      onMouseLeave={e => {
        e.target.style.transform = 'scale(1)';
        e.target.style.boxShadow = '0 4px 16px rgba(37, 211, 102, 0.4)';
      }}
    >
      <FontAwesomeIcon icon={faWhatsapp} />
    </a>
  );
}