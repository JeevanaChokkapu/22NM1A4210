import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { api } from '../api/mockApi';

const StatisticsPage = () => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUrls = async () => {
      try {
        setLoading(true);
        const data = await api.getAllUrls();
        setUrls(data);
      } catch  {
        setError('Failed to fetch URL statistics.');
      } finally {
        setLoading(false);
      }
    };

    fetchUrls();
  }, []);

  if (loading) {
    return (
      <Container sx={{ textAlign: 'center', mt: 5 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return <Container><Alert severity="error">{error}</Alert></Container>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        URL Shortener Statistics
      </Typography>

      {urls.length === 0 ? (
        <Typography>No URLs have been shortened yet.</Typography>
      ) : (
        urls.map((url) => (
          <Paper key={url.shortcode} sx={{ mb: 3, overflow: 'hidden' }}>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', pr: 2 }}>
                  <Typography sx={{ flexBasis: '40%', flexShrink: 0 }}>
                    <strong>Short URL:</strong> /{url.shortcode}
                  </Typography>
                  <Typography sx={{ color: 'text.secondary', flexBasis: '40%' }}>
                    → {url.longUrl.length > 50 ? `${url.longUrl.substring(0, 50)}...` : url.longUrl}
                  </Typography>
                  <Typography sx={{ flexBasis: '20%', textAlign: 'right' }}>
                    <strong>Clicks:</strong> {url.clicks}
                  </Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ backgroundColor: '#f7f7f7' }}>
                 <Typography><strong>Created:</strong> {new Date(url.creationDate).toLocaleString()}</Typography>
                 <Typography><strong>Expires:</strong> {new Date(url.expiryDate).toLocaleString()}</Typography>
                 <Typography sx={{ mt: 2, mb: 1 }}><strong>Click Details:</strong></Typography>
                 {url.clickDetails.length > 0 ? (
                   <TableContainer component={Paper}>
                     <Table size="small">
                       <TableHead>
                         <TableRow>
                           <TableCell>Timestamp</TableCell>
                           <TableCell>Source (Referrer)</TableCell>
                           <TableCell>Location</TableCell>
                         </TableRow>
                       </TableHead>
                       <TableBody>
                         {url.clickDetails.map((click, index) => (
                           <TableRow key={index}>
                             <TableCell>{new Date(click.timestamp).toLocaleString()}</TableCell>
                             <TableCell>{click.source}</TableCell>
                             <TableCell>{click.location}</TableCell>
                           </TableRow>
                         ))}
                       </TableBody>
                     </Table>
                   </TableContainer>
                 ) : (
                   <Typography>No clicks recorded yet.</Typography>
                 )}
              </AccordionDetails>
            </Accordion>
          </Paper>
        ))
      )}
    </Container>
  );
};

export default StatisticsPage;