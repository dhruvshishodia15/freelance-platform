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
  Avatar,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Work,
  People,
  TrendingUp,
  Add,
  Visibility,
  CheckCircle,
  Schedule,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { projectService, proposalService } from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    projects: 0,
    proposals: 0,
    completed: 0,
    earnings: 0,
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentProposals, setRecentProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch user's projects
      const projectsResponse = await projectService.getUserProjects(user.id);
      const projects = projectsResponse.data.projects || [];
      
      // Fetch user's proposals
      const proposalsResponse = await proposalService.getFreelancerProposals(user.id);
      const proposals = proposalsResponse.data.proposals || [];
      
      // Calculate stats
      const completedProjects = projects.filter(p => p.status === 'completed').length;
      const totalEarnings = proposals
        .filter(p => p.status === 'accepted')
        .reduce((sum, p) => sum + (p.proposedAmount || 0), 0);
      
      setStats({
        projects: projects.length,
        proposals: proposals.length,
        completed: completedProjects,
        earnings: totalEarnings,
      });
      
      setRecentProjects(projects.slice(0, 5));
      setRecentProposals(proposals.slice(0, 5));
      
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'success';
      case 'in-progress': return 'warning';
      case 'completed': return 'info';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getProposalStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'accepted': return 'success';
      case 'rejected': return 'error';
      case 'withdrawn': return 'info';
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
        Welcome back, {user.firstName}!
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Here's what's happening with your {user.role === 'client' ? 'projects' : 'freelancing'} today.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Work color="primary" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.projects}
                  </Typography>
                  <Typography color="text.secondary">
                    {user.role === 'client' ? 'Projects Posted' : 'Projects Applied'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <People color="secondary" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.proposals}
                  </Typography>
                  <Typography color="text.secondary">
                    {user.role === 'client' ? 'Proposals Received' : 'Proposals Sent'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <CheckCircle color="success" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    {stats.completed}
                  </Typography>
                  <Typography color="text.secondary">
                    Completed Projects
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <TrendingUp color="info" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" component="div" fontWeight="bold">
                    ${stats.earnings.toLocaleString()}
                  </Typography>
                  <Typography color="text.secondary">
                    Total Earnings
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Quick Actions
        </Typography>
        <Box display="flex" gap={2} flexWrap="wrap">
          {(user.role === 'client' || user.role === 'both') && (
            <Button
              variant="contained"
              startIcon={<Add />}
              component={Link}
              to="/create-project"
            >
              Post New Project
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<Work />}
            component={Link}
            to="/projects"
          >
            Browse Projects
          </Button>
          <Button
            variant="outlined"
            startIcon={<People />}
            component={Link}
            to="/freelancers"
          >
            Find Freelancers
          </Button>
        </Box>
      </Paper>

      <Grid container spacing={3}>
        {/* Recent Projects */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                {user.role === 'client' ? 'Your Recent Projects' : 'Recent Project Applications'}
              </Typography>
              {recentProjects.length === 0 ? (
                <Typography color="text.secondary">
                  No projects yet. {user.role === 'client' ? 'Post your first project!' : 'Start applying to projects!'}
                </Typography>
              ) : (
                <List>
                  {recentProjects.map((project, index) => (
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
                          component={Link}
                          to={`/projects/${project._id}`}
                          startIcon={<Visibility />}
                        >
                          View
                        </Button>
                      </ListItem>
                      {index < recentProjects.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
            <CardActions>
              <Button component={Link} to="/projects" size="small">
                View All Projects
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Recent Proposals */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                {user.role === 'client' ? 'Recent Proposals' : 'Your Recent Proposals'}
              </Typography>
              {recentProposals.length === 0 ? (
                <Typography color="text.secondary">
                  No proposals yet. {user.role === 'client' ? 'Proposals will appear here when freelancers apply to your projects.' : 'Start submitting proposals to projects!'}
                </Typography>
              ) : (
                <List>
                  {recentProposals.map((proposal, index) => (
                    <React.Fragment key={proposal._id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar>
                            <Schedule />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="subtitle1" fontWeight="bold">
                                {proposal.project?.title || 'Project'}
                              </Typography>
                              <Chip
                                label={proposal.status}
                                color={getProposalStatusColor(proposal.status)}
                                size="small"
                              />
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                ${proposal.proposedAmount} • {proposal.timeline}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(proposal.createdAt).toLocaleDateString()}
                              </Typography>
                            </Box>
                          }
                        />
                        <Button
                          size="small"
                          component={Link}
                          to={`/projects/${proposal.project?._id}`}
                          startIcon={<Visibility />}
                        >
                          View
                        </Button>
                      </ListItem>
                      {index < recentProposals.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
            <CardActions>
              <Button component={Link} to="/projects" size="small">
                View All Proposals
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
