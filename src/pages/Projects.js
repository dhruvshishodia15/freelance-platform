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
} from '@mui/material';
import {
  Search,
  Work,
  AttachMoney,
  Schedule,
  Person,
  Visibility,
} from '@mui/icons-material';
import { projectService } from '../services/api';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    budgetMin: '',
    budgetMax: '',
    timeline: '',
    experience: '',
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.current,
        limit: 12,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value !== '')
        ),
      };

      const response = await projectService.getProjects(params);
      setProjects(response.data.projects || []);
      setPagination(response.data.pagination || pagination);
    } catch (err) {
      setError('Failed to load projects');
      console.error('Projects error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.current]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handlePageChange = (event, page) => {
    setPagination(prev => ({ ...prev, current: page }));
  };

  const getCategoryLabel = (category) => {
    const labels = {
      'web-development': 'Web Development',
      'mobile-development': 'Mobile Development',
      'design': 'Design',
      'writing': 'Writing',
      'marketing': 'Marketing',
      'data-science': 'Data Science',
      'devops': 'DevOps',
      'other': 'Other',
    };
    return labels[category] || category;
  };

  const getTimelineLabel = (timeline) => {
    const labels = {
      'less-than-1-month': 'Less than 1 month',
      '1-to-3-months': '1 to 3 months',
      '3-to-6-months': '3 to 6 months',
      'more-than-6-months': 'More than 6 months',
    };
    return labels[timeline] || timeline;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'success';
      case 'in-progress': return 'warning';
      case 'completed': return 'info';
      case 'cancelled': return 'error';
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
        Browse Projects
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Find the perfect project for your skills and interests
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Filter Projects
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Search projects"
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
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                label="Category"
              >
                <MenuItem value="">All Categories</MenuItem>
                <MenuItem value="web-development">Web Development</MenuItem>
                <MenuItem value="mobile-development">Mobile Development</MenuItem>
                <MenuItem value="design">Design</MenuItem>
                <MenuItem value="writing">Writing</MenuItem>
                <MenuItem value="marketing">Marketing</MenuItem>
                <MenuItem value="data-science">Data Science</MenuItem>
                <MenuItem value="devops">DevOps</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Min Budget"
              type="number"
              value={filters.budgetMin}
              onChange={(e) => handleFilterChange('budgetMin', e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">$</InputAdornment>,
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Max Budget"
              type="number"
              value={filters.budgetMax}
              onChange={(e) => handleFilterChange('budgetMax', e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">$</InputAdornment>,
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Timeline</InputLabel>
              <Select
                value={filters.timeline}
                onChange={(e) => handleFilterChange('timeline', e.target.value)}
                label="Timeline"
              >
                <MenuItem value="">Any Timeline</MenuItem>
                <MenuItem value="less-than-1-month">Less than 1 month</MenuItem>
                <MenuItem value="1-to-3-months">1 to 3 months</MenuItem>
                <MenuItem value="3-to-6-months">3 to 6 months</MenuItem>
                <MenuItem value="more-than-6-months">More than 6 months</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <Box textAlign="center" py={8}>
          <Work sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            No projects found
          </Typography>
          <Typography color="text.secondary">
            Try adjusting your filters or check back later for new projects.
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {projects.map((project) => (
              <Grid item xs={12} sm={6} md={4} key={project._id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                      <Chip
                        label={getCategoryLabel(project.category)}
                        color="primary"
                        size="small"
                      />
                      <Chip
                        label={project.status}
                        color={getStatusColor(project.status)}
                        size="small"
                      />
                    </Box>
                    
                    <Typography variant="h6" component="h2" gutterBottom fontWeight="bold">
                      {project.title}
                    </Typography>
                    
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
                      {project.description}
                    </Typography>

                    <Box display="flex" alignItems="center" gap={2} mb={2}>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <AttachMoney color="success" fontSize="small" />
                        <Typography variant="body2" fontWeight="bold">
                          ${project.budget.amount.toLocaleString()}
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Schedule color="info" fontSize="small" />
                        <Typography variant="body2">
                          {getTimelineLabel(project.timeline)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={0.5} mb={2}>
                      <Person color="action" fontSize="small" />
                      <Typography variant="body2" color="text.secondary">
                        {project.client.firstName} {project.client.lastName}
                      </Typography>
                    </Box>

                    <Box display="flex" flexWrap="wrap" gap={0.5}>
                      {project.skills.slice(0, 3).map((skill, index) => (
                        <Chip
                          key={index}
                          label={skill}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                      {project.skills.length > 3 && (
                        <Chip
                          label={`+${project.skills.length - 3} more`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </CardContent>
                  
                  <CardActions>
                    <Button
                      component={Link}
                      to={`/projects/${project._id}`}
                      startIcon={<Visibility />}
                      fullWidth
                    >
                      View Details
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

export default Projects;
