import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/mockApi';
import { Container, Typography, CircularProgress, Alert } from '@mui/material';

const RedirectPage = () => {
  const { shortcode } = useParams();
  const [error, setError] = useState('');

  useEffect(() => {
    const handleRedirect = async () => {
      try {
        const urlData = await api.getUrlByShortcode(shortcode);

        if (urlData) {
          // Record the click first
          await api.recordClick(shortcode);
          // Then perform the redirect
          window.location.href = urlData.longUrl;
        } else {
          setError(`The short link was not found or has expired.`);
        }
      } catch  {
        setError('An error occurred while trying to redirect.');
      }
    };

    handleRedirect();
  }, [shortcode]);

  return (
    <Container sx={{ textAlign: 'center', mt: 10 }}>
      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <>
          <CircularProgress />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Redirecting...
          </Typography>
        </>
      )}
    </Container>
  );
};

export default RedirectPage;