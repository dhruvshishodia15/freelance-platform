import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  CircularProgress,
  Alert,
  Paper,
  InputAdornment,
  Avatar,
  Rating,
} from '@mui/material';
import {
  Search,
  Person,
  LocationOn,
  Visibility,
  AttachMoney,
} from '@mui/icons-material';
import { userService } from '../services/api';

const Freelancers = () => {
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    skills: '',
    experience: '',
    location: '',
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });

  const fetchFreelancers = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.current,
        limit: 12,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value !== '')
        ),
      };

      const response = await userService.getFreelancers(params);
      setFreelancers(response.data.freelancers || []);
      setPagination(response.data.pagination || pagination);
    } catch (err) {
      setError('Failed to load freelancers');
      console.error('Freelancers error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.current]);

  useEffect(() => {
    fetchFreelancers();
  }, [fetchFreelancers]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handlePageChange = (event, page) => {
    setPagination(prev => ({ ...prev, current: page }));
  };

  const getExperienceLabel = (experience) => {
    const labels = {
      'entry': 'Entry Level',
      'intermediate': 'Intermediate',
      'expert': 'Expert',
    };
    return labels[experience] || experience;
  };

  const getAvailabilityColor = (availability) => {
    switch (availability) {
      case 'available': return 'success';
      case 'busy': return 'warning';
      case 'unavailable': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
        Find Freelancers
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Discover talented freelancers for your projects
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Filter Freelancers
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Search freelancers"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Skills"
              value={filters.skills}
              onChange={(e) => handleFilterChange('skills', e.target.value)}
              placeholder="e.g., React, Python"
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Experience</InputLabel>
              <Select
                value={filters.experience}
                onChange={(e) => handleFilterChange('experience', e.target.value)}
                label="Experience"
              >
                <MenuItem value="">All Levels</MenuItem>
                <MenuItem value="entry">Entry Level</MenuItem>
                <MenuItem value="intermediate">Intermediate</MenuItem>
                <MenuItem value="expert">Expert</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Location"
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              placeholder="e.g., United States"
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Freelancers Grid */}
      {freelancers.length === 0 ? (
        <Box textAlign="center" py={8}>
          <Person sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            No freelancers found
          </Typography>
          <Typography color="text.secondary">
            Try adjusting your filters or check back later for new freelancers.
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {freelancers.map((freelancer) => (
              <Grid item xs={12} sm={6} md={4} key={freelancer._id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" alignItems="center" gap={2} mb={2}>
                      <Avatar
                        src={freelancer.profile?.profileImage}
                        sx={{ width: 60, height: 60 }}
                      >
                        <Person />
                      </Avatar>
                      <Box flexGrow={1}>
                        <Typography variant="h6" component="h2" fontWeight="bold">
                          {freelancer.firstName} {freelancer.lastName}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Rating
                            value={freelancer.rating?.average || 0}
                            readOnly
                            size="small"
                          />
                          <Typography variant="body2" color="text.secondary">
                            ({freelancer.rating?.count || 0} reviews)
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                      <Chip
                        label={getExperienceLabel(freelancer.profile?.experience || 'entry')}
                        color="primary"
                        size="small"
                      />
                      <Chip
                        label={freelancer.profile?.availability || 'available'}
                        color={getAvailabilityColor(freelancer.profile?.availability)}
                        size="small"
                      />
                    </Box>

                    {freelancer.profile?.bio && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          mb: 2,
                        }}
                      >
                        {freelancer.profile.bio}
                      </Typography>
                    )}

                    {freelancer.profile?.hourlyRate && (
                      <Box display="flex" alignItems="center" gap={0.5} mb={2}>
                        <AttachMoney color="success" fontSize="small" />
                        <Typography variant="body2" fontWeight="bold">
                          ${freelancer.profile.hourlyRate}/hour
                        </Typography>
                      </Box>
                    )}

                    {freelancer.profile?.location && (
                      <Box display="flex" alignItems="center" gap={0.5} mb={2}>
                        <LocationOn color="action" fontSize="small" />
                        <Typography variant="body2" color="text.secondary">
                          {freelancer.profile.location.country}
                          {freelancer.profile.location.city && `, ${freelancer.profile.location.city}`}
                        </Typography>
                      </Box>
                    )}

                    <Typography variant="body2" fontWeight="bold" gutterBottom>
                      Skills:
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={0.5}>
                      {freelancer.profile?.skills?.slice(0, 4).map((skill, index) => (
                        <Chip
                          key={index}
                          label={skill}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                      {freelancer.profile?.skills?.length > 4 && (
                        <Chip
                          label={`+${freelancer.profile.skills.length - 4} more`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </CardContent>
                  
                  <CardActions>
                    <Button
                      component={Link}
                      to={`/profile/${freelancer._id}`}
                      startIcon={<Visibility />}
                      fullWidth
                    >
                      View Profile
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <Box display="flex" justifyContent="center" mt={4}>
              <Pagination
                count={pagination.pages}
                page={pagination.current}
                onChange={handlePageChange}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default Freelancers;
