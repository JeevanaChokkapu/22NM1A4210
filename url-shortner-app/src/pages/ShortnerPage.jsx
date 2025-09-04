import React, { useState } from 'react';
import {
  Container,
  TextField,
  Button,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  IconButton,
  Stack,
  Link
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { api } from '../api/mockApi';

const ShortenerPage = () => {
  const [inputs, setInputs] = useState([{ longUrl: '', customShortcode: '', validityMinutes: '' }]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (index, event) => {
    const values = [...inputs];
    values[index][event.target.name] = event.target.value;
    setInputs(values);
  };

  const handleAddFields = () => {
    if (inputs.length < 5) {
      setInputs([...inputs, { longUrl: '', customShortcode: '', validityMinutes: '' }]);
    }
  };

  const handleRemoveFields = (index) => {
    const values = [...inputs];
    values.splice(index, 1);
    setInputs(values);
  };

  

  const validateInputs = () => {
    for (const input of inputs) {
      if (!input.longUrl) {
        return 'The original URL is required.';
      }
      try {
        new URL(input.longUrl);
      } catch {
        return `"${input.longUrl}" is not a valid URL.`;
      }
      if (input.validityMinutes && !/^\d+$/.test(input.validityMinutes)) {
        return 'Validity must be a whole number (in minutes).';
      }
      if (input.customShortcode && !/^[a-zA-Z0-9_-]+$/.test(input.customShortcode)) {
        return 'Custom shortcode can only contain letters, numbers, hyphens, and underscores.';
      }
    }
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validateInputs();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setLoading(true);
    setResults([]);

    try {
      const promises = inputs.map(input => api.createShortUrl(input));
      const settledResults = await Promise.allSettled(promises);
      
      const successfulResults = settledResults
        .filter(res => res.status === 'fulfilled')
        .map(res => res.value);
      
      const failedResults = settledResults
        .filter(res => res.status === 'rejected')
        .map(res => res.reason.message);
      
      setResults(successfulResults);

      if (failedResults.length > 0) {
        setError(failedResults.join(' '));
      }

    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Create Short URLs
      </Typography>

      {inputs.map((input, index) => (
        <Paper key={index} sx={{ p: 2, mb: 2, position: 'relative' }}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Original Long URL"
              name="longUrl"
              value={input.longUrl}
              onChange={event => handleInputChange(index, event)}
              variant="outlined"
              required
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Custom Shortcode (Optional)"
                name="customShortcode"
                value={input.customShortcode}
                onChange={event => handleInputChange(index, event)}
                variant="outlined"
                sx={{ flex: 1 }}
              />
              <TextField
                label="Validity (Minutes, Optional)"
                name="validityMinutes"
                value={input.validityMinutes}
                onChange={event => handleInputChange(index, event)}
                variant="outlined"
                placeholder="Default: 30"
                sx={{ flex: 1 }}
              />
            </Stack>
          </Stack>
          {inputs.length > 1 && (
            <IconButton
              onClick={() => handleRemoveFields(index)}
              sx={{ position: 'absolute', top: 8, right: 8 }}
              color="error"
            >
              <RemoveCircleOutlineIcon />
            </IconButton>
          )}
        </Paper>
      ))}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading || inputs.length === 0}
        >
          {loading ? <CircularProgress size={24} /> : 'Shorten'}
        </Button>
        <Button
          startIcon={<AddCircleOutlineIcon />}
          onClick={handleAddFields}
          disabled={inputs.length >= 5}
        >
          Add URL
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

      {results.length > 0 && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>Results</Typography>
          {results.map((result, index) => (
            <Paper key={index} sx={{ p: 2, mb: 2 }}>
              <Typography><strong>Original URL:</strong> {result.longUrl}</Typography>
              <Typography>
                <strong>Short URL:</strong>{' '}
                <Link href={`${window.location.origin}/${result.shortcode}`} target="_blank">
                    {`${window.location.origin}/${result.shortcode}`}
                </Link>
              </Typography>
              <Typography><strong>Expires At:</strong> {new Date(result.expiryDate).toLocaleString()}</Typography>
            </Paper>
          ))}
        </Box>
      )}
    </Container>
  );
};

export default ShortenerPage;