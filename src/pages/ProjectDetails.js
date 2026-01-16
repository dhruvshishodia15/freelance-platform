import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Chip,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  AttachMoney,
  Schedule,
  Person,
  Send,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { projectService, proposalService } from '../services/api';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showProposalDialog, setShowProposalDialog] = useState(false);
  const [proposalData, setProposalData] = useState({
    message: '',
    proposedAmount: '',
    timeline: '',
  });
  const [submittingProposal, setSubmittingProposal] = useState(false);

  useEffect(() => {
    fetchProjectDetails();
    if (isAuthenticated && user.role === 'client') {
      fetchProposals();
    }
  }, [id, isAuthenticated, user.role]);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const response = await projectService.getProject(id);
      setProject(response.data.project);
    } catch (err) {
      setError('Failed to load project details');
      console.error('Project details error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProposals = async () => {
    try {
      const response = await proposalService.getProjectProposals(id);
      setProposals(response.data.proposals || []);
    } catch (err) {
      console.error('Proposals error:', err);
    }
  };

  const handleProposalSubmit = async () => {
    try {
      setSubmittingProposal(true);
      await proposalService.submitProposal({
        project: id,
        message: proposalData.message,
        proposedAmount: parseFloat(proposalData.proposedAmount),
        timeline: proposalData.timeline,
      });
      
      setShowProposalDialog(false);
      setProposalData({ message: '', proposedAmount: '', timeline: '' });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit proposal');
    } finally {
      setSubmittingProposal(false);
    }
  };

  const handleAcceptProposal = async (proposalId) => {
    try {
      await proposalService.acceptProposal(proposalId);
      fetchProjectDetails();
      fetchProposals();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept proposal');
    }
  };

  const handleRejectProposal = async (proposalId) => {
    try {
      await proposalService.rejectProposal(proposalId, '');
      fetchProposals();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject proposal');
    }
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

  if (!project) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Project not found</Alert>
      </Container>
    );
  }

  const isClient = isAuthenticated && user.role === 'client' && project.client._id === user.id;
  const isFreelancer = isAuthenticated && (user.role === 'freelancer' || user.role === 'both');
  const canSubmitProposal = isFreelancer && project.status === 'open';

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Project Details */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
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
                {project.isUrgent && (
                  <Chip label="Urgent" color="error" size="small" />
                )}
              </Box>

              <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
                {project.title}
              </Typography>

              <Box display="flex" alignItems="center" gap={2} mb={3}>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <AttachMoney color="success" />
                  <Typography variant="h6" fontWeight="bold">
                    ${project.budget.amount.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ({project.budget.type})
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <Schedule color="info" />
                  <Typography variant="body2">
                    {getTimelineLabel(project.timeline)}
                  </Typography>
                </Box>
              </Box>

              <Typography variant="h6" gutterBottom fontWeight="bold">
                Project Description
              </Typography>
              <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-wrap' }}>
                {project.description}
              </Typography>

              <Typography variant="h6" gutterBottom fontWeight="bold">
                Required Skills
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1} mb={3}>
                {project.skills.map((skill, index) => (
                  <Chip key={index} label={skill} variant="outlined" />
                ))}
              </Box>

              {project.requirements && (
                <>
                  <Typography variant="h6" gutterBottom fontWeight="bold">
                    Requirements
                  </Typography>
                  <Box mb={3}>
                    <Typography variant="body2" color="text.secondary">
                      Experience Level: {project.requirements.experience}
                    </Typography>
                    {project.requirements.location && (
                      <Typography variant="body2" color="text.secondary">
                        Location: {project.requirements.location}
                      </Typography>
                    )}
                    {project.requirements.timezone && (
                      <Typography variant="body2" color="text.secondary">
                        Timezone: {project.requirements.timezone}
                      </Typography>
                    )}
                  </Box>
                </>
              )}

              <Typography variant="body2" color="text.secondary">
                Posted on {new Date(project.createdAt).toLocaleDateString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Client Info & Actions */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Client Information
              </Typography>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Avatar>
                  <Person />
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {project.client.firstName} {project.client.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {project.client.profile?.verified && (
                      <Chip label="Verified" color="success" size="small" />
                    )}
                  </Typography>
                </Box>
              </Box>

              {project.client.rating && (
                <Box mb={2}>
                  <Typography variant="body2" color="text.secondary">
                    Client Rating: {project.client.rating.average}/5 ({project.client.rating.count} reviews)
                  </Typography>
                </Box>
              )}

              <Divider sx={{ my: 2 }} />

              {canSubmitProposal && (
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<Send />}
                  onClick={() => setShowProposalDialog(true)}
                >
                  Submit Proposal
                </Button>
              )}

              {isClient && project.status === 'open' && (
                <Box mt={2}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {proposals.length} proposal{proposals.length !== 1 ? 's' : ''} received
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Proposals for Client */}
          {isClient && proposals.length > 0 && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Proposals ({proposals.length})
                </Typography>
                <List>
                  {proposals.map((proposal, index) => (
                    <React.Fragment key={proposal._id}>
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
                                {proposal.freelancer.firstName} {proposal.freelancer.lastName}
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
                                ${proposal.proposedAmount} • {getTimelineLabel(proposal.timeline)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(proposal.createdAt).toLocaleDateString()}
                              </Typography>
                            </Box>
                          }
                        />
                        {proposal.status === 'pending' && (
                          <Box display="flex" gap={1}>
                            <Button
                              size="small"
                              color="success"
                              startIcon={<CheckCircle />}
                              onClick={() => handleAcceptProposal(proposal._id)}
                            >
                              Accept
                            </Button>
                            <Button
                              size="small"
                              color="error"
                              startIcon={<Cancel />}
                              onClick={() => handleRejectProposal(proposal._id)}
                            >
                              Reject
                            </Button>
                          </Box>
                        )}
                      </ListItem>
                      {index < proposals.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Proposal Dialog */}
      <Dialog open={showProposalDialog} onClose={() => setShowProposalDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Submit Proposal</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Proposal Message"
            multiline
            rows={4}
            value={proposalData.message}
            onChange={(e) => setProposalData(prev => ({ ...prev, message: e.target.value }))}
            margin="normal"
            placeholder="Describe why you're the best fit for this project..."
          />
          
          <TextField
            fullWidth
            label="Proposed Amount"
            type="number"
            value={proposalData.proposedAmount}
            onChange={(e) => setProposalData(prev => ({ ...prev, proposedAmount: e.target.value }))}
            margin="normal"
            InputProps={{
              startAdornment: <span style={{ marginRight: 8 }}>$</span>,
            }}
          />

          <FormControl fullWidth margin="normal">
            <InputLabel>Timeline</InputLabel>
            <Select
              value={proposalData.timeline}
              onChange={(e) => setProposalData(prev => ({ ...prev, timeline: e.target.value }))}
              label="Timeline"
            >
              <MenuItem value="less-than-1-week">Less than 1 week</MenuItem>
              <MenuItem value="1-to-2-weeks">1 to 2 weeks</MenuItem>
              <MenuItem value="2-to-4-weeks">2 to 4 weeks</MenuItem>
              <MenuItem value="1-to-2-months">1 to 2 months</MenuItem>
              <MenuItem value="more-than-2-months">More than 2 months</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowProposalDialog(false)}>Cancel</Button>
          <Button
            onClick={handleProposalSubmit}
            variant="contained"
            disabled={submittingProposal || !proposalData.message || !proposalData.proposedAmount || !proposalData.timeline}
          >
            {submittingProposal ? <CircularProgress size={24} /> : 'Submit Proposal'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProjectDetails;
