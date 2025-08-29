const AccessDenied = () => {
  return (
    <div style={styles.container}>
      <h1>Access Denied</h1>
      <p>content not available</p>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f5f5f5',
    textAlign: 'center',
    padding: '20px'
  }
};

export default AccessDenied;
