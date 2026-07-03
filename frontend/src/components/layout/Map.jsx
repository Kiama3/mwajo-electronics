export default function Map() {
  const location = {
    address: 'Mwajo House, Mombasa Road, Nairobi',
  };

  return (
    <div style={{ 
      borderRadius: '12px', 
      overflow: 'hidden', 
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      marginTop: '20px',
      marginBottom: '20px'
    }}>
      <iframe
        src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(location.address)}`}
        width="100%"
        height="300"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Mwajo Electronics Location"
      />
    </div>
  );
}