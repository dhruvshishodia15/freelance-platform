import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  Grid,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { projectService } from '../services/api';

const CreateProject = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: {
      type: 'fixed',
      amount: '',
      currency: 'USD',
    },
    timeline: '',
    skills: [],
    category: '',
    isUrgent: false,
    requirements: {
      experience: 'entry',
      location: '',
      timezone: '',
    },
  });
  const [skillInput, setSkillInput] = useState('');

  const handleChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleAddSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()],
      }));
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate required fields
      if (!formData.title || !formData.description || !formData.budget.amount || !formData.timeline || !formData.category || formData.skills.length === 0) {
        setError('Please fill in all required fields');
        setLoading(false);
        return;
      }

      const projectData = {
        ...formData,
        budget: {
          ...formData.budget,
          amount: parseFloat(formData.budget.amount),
        },
      };

      await projectService.createProject(projectData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
      console.error('Create project error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
        Post a New Project
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Describe your project and find the perfect freelancer for the job
      </Typography>

      <Paper elevation={3} sx={{ p: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Project Title"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            margin="normal"
            required
            placeholder="e.g., Build a responsive e-commerce website"
          />

          <TextField
            fullWidth
            label="Project Description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            margin="normal"
            required
            multiline
            rows={6}
            placeholder="Describe your project in detail. Include requirements, deliverables, and any specific instructions..."
          />

          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth margin="normal" required>
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  label="Category"
                >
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

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth margin="normal" required>
                <InputLabel>Timeline</InputLabel>
                <Select
                  value={formData.timeline}
                  onChange={(e) => handleChange('timeline', e.target.value)}
                  label="Timeline"
                >
                  <MenuItem value="less-than-1-month">Less than 1 month</MenuItem>
                  <MenuItem value="1-to-3-months">1 to 3 months</MenuItem>
                  <MenuItem value="3-to-6-months">3 to 6 months</MenuItem>
                  <MenuItem value="more-than-6-months">More than 6 months</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth margin="normal" required>
                <InputLabel>Budget Type</InputLabel>
                <Select
                  value={formData.budget.type}
                  onChange={(e) => handleChange('budget.type', e.target.value)}
                  label="Budget Type"
                >
                  <MenuItem value="fixed">Fixed Price</MenuItem>
                  <MenuItem value="hourly">Hourly Rate</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Budget Amount"
                type="number"
                value={formData.budget.amount}
                onChange={(e) => handleChange('budget.amount', e.target.value)}
                margin="normal"
                required
                InputProps={{
                  startAdornment: <span style={{ marginRight: 8 }}>$</span>,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Currency</InputLabel>
                <Select
                  value={formData.budget.currency}
                  onChange={(e) => handleChange('budget.currency', e.target.value)}
                  label="Currency"
                >
                  <MenuItem value="USD">USD</MenuItem>
                  <MenuItem value="EUR">EUR</MenuItem>
                  <MenuItem value="GBP">GBP</MenuItem>
                  <MenuItem value="INR">INR</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Required Skills
            </Typography>
            <Box display="flex" gap={1} mb={2}>
              <TextField
                label="Add skill"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                size="small"
              />
              <Button onClick={handleAddSkill} variant="outlined" size="small">
                Add
              </Button>
            </Box>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {formData.skills.map((skill, index) => (
                <Chip
                  key={index}
                  label={skill}
                  onDelete={() => handleRemoveSkill(skill)}
                  color="primary"
                />
              ))}
            </Box>
          </Box>

          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Project Requirements
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Experience Level</InputLabel>
                  <Select
                    value={formData.requirements.experience}
                    onChange={(e) => handleChange('requirements.experience', e.target.value)}
                    label="Experience Level"
                  >
                    <MenuItem value="entry">Entry Level</MenuItem>
                    <MenuItem value="intermediate">Intermediate</MenuItem>
                    <MenuItem value="expert">Expert</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Preferred Location"
                  value={formData.requirements.location}
                  onChange={(e) => handleChange('requirements.location', e.target.value)}
                  margin="normal"
                  placeholder="e.g., United States, Remote"
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Timezone"
                  value={formData.requirements.timezone}
                  onChange={(e) => handleChange('requirements.timezone', e.target.value)}
                  margin="normal"
                  placeholder="e.g., EST, PST"
                />
              </Grid>
            </Grid>
          </Box>

          <Box sx={{ mt: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isUrgent}
                  onChange={(e) => handleChange('isUrgent', e.target.checked)}
                />
              }
              label="This is an urgent project"
            />
          </Box>

          <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ flexGrow: 1 }}
            >
              {loading ? <CircularProgress size={24} /> : 'Post Project'}
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default CreateProject;
