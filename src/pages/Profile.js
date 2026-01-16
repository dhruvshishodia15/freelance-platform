import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Avatar,
  Rating,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Paper,
  Tab,
  Tabs,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Person,
  Work,
  AttachMoney,
  LocationOn,
  Star,
  Edit,
  Visibility,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { userService, projectService, reviewService } from '../services/api';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);

  const isOwnProfile = isAuthenticated && currentUser.id === id;

  const fetchProfileData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch user profile
      const userResponse = await userService.getProfile(id);
      setProfileUser(userResponse.data.user);
      
      // Fetch user's projects
      const projectsResponse = await projectService.getUserProjects(id);
      setProjects(projectsResponse.data.projects || []);
      
      // Fetch user's reviews
      const reviewsResponse = await reviewService.getUserReviews(id);
      setReviews(reviewsResponse.data.reviews || []);
      
    } catch (err) {
      setError('Failed to load profile data');
      console.error('Profile error:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  const handleEditProfile = () => {
    setEditData({
      firstName: profileUser.firstName,
      lastName: profileUser.lastName,
      bio: profileUser.profile?.bio || '',
      hourlyRate: profileUser.profile?.hourlyRate || '',
      experience: profileUser.profile?.experience || 'entry',
      availability: profileUser.profile?.availability || 'available',
      location: {
        country: profileUser.profile?.location?.country || '',
        city: profileUser.profile?.location?.city || '',
        timezone: profileUser.profile?.location?.timezone || '',
      },
    });
    setShowEditDialog(true);
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      await userService.updateProfile(editData);
      setShowEditDialog(false);
      fetchProfileData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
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

  if (!profileUser) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">User not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Profile Header */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3}>
              <Box display="flex" justifyContent="center">
                <Avatar
                  src={profileUser.profile?.profileImage}
                  sx={{ width: 120, height: 120 }}
                >
                  <Person sx={{ fontSize: 60 }} />
                </Avatar>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
                {profileUser.firstName} {profileUser.lastName}
              </Typography>
              
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Rating
                  value={profileUser.rating?.average || 0}
                  readOnly
                  size="small"
                />
                <Typography variant="body2" color="text.secondary">
                  {profileUser.rating?.average || 0}/5 ({profileUser.rating?.count || 0} reviews)
                </Typography>
              </Box>

              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Chip
                  label={getExperienceLabel(profileUser.profile?.experience || 'entry')}
                  color="primary"
                  size="small"
                />
                <Chip
                  label={profileUser.profile?.availability || 'available'}
                  color={getAvailabilityColor(profileUser.profile?.availability)}
                  size="small"
                />
                {profileUser.profile?.verified && (
                  <Chip label="Verified" color="success" size="small" />
                )}
              </Box>

              {profileUser.profile?.bio && (
                <Typography variant="body1" color="text.secondary" paragraph>
                  {profileUser.profile.bio}
                </Typography>
              )}

              <Box display="flex" alignItems="center" gap={2}>
                {profileUser.profile?.hourlyRate && (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <AttachMoney color="success" />
                    <Typography variant="body2" fontWeight="bold">
                      ${profileUser.profile.hourlyRate}/hour
                    </Typography>
                  </Box>
                )}
                {profileUser.profile?.location?.country && (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <LocationOn color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {profileUser.profile.location.country}
                      {profileUser.profile.location.city && `, ${profileUser.profile.location.city}`}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box display="flex" flexDirection="column" gap={1}>
                {isOwnProfile && (
                  <Button
                    variant="contained"
                    startIcon={<Edit />}
                    onClick={handleEditProfile}
                  >
                    Edit Profile
                  </Button>
                )}
                <Button
                  variant="outlined"
                  startIcon={<Work />}
                  onClick={() => navigate('/projects')}
                >
                  Browse Projects
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Skills */}
      {profileUser.profile?.skills && profileUser.profile.skills.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Skills
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {profileUser.profile.skills.map((skill, index) => (
                <Chip key={index} label={skill} variant="outlined" />
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Projects" />
          <Tab label="Reviews" />
        </Tabs>
      </Paper>

      {/* Projects Tab */}
      {tabValue === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              {profileUser.role === 'client' ? 'Posted Projects' : 'Project Applications'}
            </Typography>
            {projects.length === 0 ? (
              <Box textAlign="center" py={4}>
                <Work sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No projects yet
                </Typography>
                <Typography color="text.secondary">
                  {profileUser.role === 'client' ? 'Start posting projects to find freelancers!' : 'Start applying to projects to build your portfolio!'}
                </Typography>
              </Box>
            ) : (
              <List>
                {projects.map((project, index) => (
                  <React.Fragment key={project._id}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <Work />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {project.title}
                            </Typography>
                            <Chip
                              label={project.status}
                              color={getStatusColor(project.status)}
                              size="small"
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              ${project.budget.amount} • {project.timeline}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(project.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                      />
                      <Button
                        size="small"
                        component="a"
                        href={`/projects/${project._id}`}
                        startIcon={<Visibility />}
                      >
                        View
                      </Button>
                    </ListItem>
                    {index < projects.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      )}

      {/* Reviews Tab */}
      {tabValue === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Reviews ({reviews.length})
            </Typography>
            {reviews.length === 0 ? (
              <Box textAlign="center" py={4}>
                <Star sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No reviews yet
                </Typography>
                <Typography color="text.secondary">
                  Reviews will appear here after completing projects.
                </Typography>
              </Box>
            ) : (
              <List>
                {reviews.map((review, index) => (
                  <React.Fragment key={review._id}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <Person />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {review.reviewer.firstName} {review.reviewer.lastName}
                            </Typography>
                            <Rating value={review.rating} readOnly size="small" />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {review.comment}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < reviews.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      )}

      {/* Edit Profile Dialog */}
      <Dialog open={showEditDialog} onClose={() => setShowEditDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="First Name"
                value={editData.firstName || ''}
                onChange={(e) => setEditData(prev => ({ ...prev, firstName: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={editData.lastName || ''}
                onChange={(e) => setEditData(prev => ({ ...prev, lastName: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Bio"
                multiline
                rows={3}
                value={editData.bio || ''}
                onChange={(e) => setEditData(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Tell us about yourself..."
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Hourly Rate"
                type="number"
                value={editData.hourlyRate || ''}
                onChange={(e) => setEditData(prev => ({ ...prev, hourlyRate: e.target.value }))}
                InputProps={{
                  startAdornment: <span style={{ marginRight: 8 }}>$</span>,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Experience Level</InputLabel>
                <Select
                  value={editData.experience || 'entry'}
                  onChange={(e) => setEditData(prev => ({ ...prev, experience: e.target.value }))}
                  label="Experience Level"
                >
                  <MenuItem value="entry">Entry Level</MenuItem>
                  <MenuItem value="intermediate">Intermediate</MenuItem>
                  <MenuItem value="expert">Expert</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Availability</InputLabel>
                <Select
                  value={editData.availability || 'available'}
                  onChange={(e) => setEditData(prev => ({ ...prev, availability: e.target.value }))}
                  label="Availability"
                >
                  <MenuItem value="available">Available</MenuItem>
                  <MenuItem value="busy">Busy</MenuItem>
                  <MenuItem value="unavailable">Unavailable</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Country"
                value={editData.location?.country || ''}
                onChange={(e) => setEditData(prev => ({ 
                  ...prev, 
                  location: { ...prev.location, country: e.target.value }
                }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="City"
                value={editData.location?.city || ''}
                onChange={(e) => setEditData(prev => ({ 
                  ...prev, 
                  location: { ...prev.location, city: e.target.value }
                }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Timezone"
                value={editData.location?.timezone || ''}
                onChange={(e) => setEditData(prev => ({ 
                  ...prev, 
                  location: { ...prev.location, timezone: e.target.value }
                }))}
                placeholder="e.g., EST, PST"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowEditDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveProfile}
            variant="contained"
            disabled={saving}
          >
            {saving ? <CircularProgress size={24} /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Profile;
