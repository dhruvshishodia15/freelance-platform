import React from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Box,
  Paper,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Work,
  People,
  TrendingUp,
  Security,
  Speed,
  Support,
  Search,
  Assignment,
  Payment,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: <Work sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Find Projects',
      description: 'Browse thousands of projects posted by clients worldwide.',
    },
    {
      icon: <People sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Connect with Clients',
      description: 'Build lasting relationships with clients and grow your business.',
    },
    {
      icon: <TrendingUp sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Grow Your Skills',
      description: 'Work on diverse projects and expand your skill set.',
    },
    {
      icon: <Security sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Secure Payments',
      description: 'Get paid safely with our secure escrow system.',
    },
    {
      icon: <Speed sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: 'Fast Matching',
      description: 'Our smart algorithm matches you with the right projects.',
    },
    {
      icon: <Support sx={{ fontSize: 40, color: 'primary.main' }} />,
      title: '24/7 Support',
      description: 'Get help whenever you need it with our dedicated support team.',
    },
  ];

  const steps = [
    {
      label: 'Create Your Profile',
      description: 'Sign up and showcase your skills, experience, and portfolio.',
      icon: <People />,
    },
    {
      label: 'Find Projects',
      description: 'Browse and apply to projects that match your expertise.',
      icon: <Search />,
    },
    {
      label: 'Get Hired',
      description: 'Connect with clients and start working on exciting projects.',
      icon: <Assignment />,
    },
    {
      label: 'Receive Payment',
      description: 'Complete projects and get paid securely through our platform.',
      icon: <Payment />,
    },
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
          color: 'white',
          py: 10,
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
            Welcome to Freelanco
          </Typography>
          <Typography variant="h5" component="p" gutterBottom sx={{ mb: 4 }}>
            The world's leading freelancing platform connecting talented freelancers
            with clients who need their skills.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              component={Link}
              to={isAuthenticated ? '/dashboard' : '/register'}
              sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }}
            >
              Get Started
            </Button>
            <Button
              variant="outlined"
              size="large"
              component={Link}
              to="/projects"
              sx={{ borderColor: 'white', color: 'white', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' } }}
            >
              Browse Projects
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" component="h2" textAlign="center" gutterBottom fontWeight="bold">
          Why Choose Freelanco?
        </Typography>
        <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
          We provide everything you need to succeed as a freelancer or find the perfect talent for your project.
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card sx={{ height: '100%', textAlign: 'center', p: 2, transition: 'transform 0.3s', '&:hover': { transform: 'translateY(-5px)' } }}>
                <CardContent>
                  <Box sx={{ mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h5" component="h3" gutterBottom fontWeight="bold">
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* How It Works Section */}
      <Box sx={{ bgcolor: 'grey.100', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" component="h2" textAlign="center" gutterBottom fontWeight="bold">
            How It Works
          </Typography>
          <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
            Get started in just a few simple steps.
          </Typography>

          <Stepper alternativeLabel sx={{ mb: 4 }}>
            {steps.map((step, index) => (
              <Step key={index}>
                <StepLabel
                  icon={step.icon}
                  sx={{
                    '& .MuiStepIcon-root': {
                      color: 'primary.main',
                    },
                  }}
                >
                  <Typography variant="h6" fontWeight="bold">
                    {step.label}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {step.description}
                  </Typography>
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Container>
      </Box>

      {/* Stats Section */}
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} textAlign="center">
            <Grid item xs={12} sm={4}>
              <Typography variant="h3" component="div" fontWeight="bold">
                10K+
              </Typography>
              <Typography variant="h6">
                Active Freelancers
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="h3" component="div" fontWeight="bold">
                5K+
              </Typography>
              <Typography variant="h6">
                Projects Completed
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="h3" component="div" fontWeight="bold">
                98%
              </Typography>
              <Typography variant="h6">
                Client Satisfaction
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Paper elevation={3} sx={{ p: 6 }}>
          <Typography variant="h4" component="h2" gutterBottom fontWeight="bold">
            Ready to Start Your Freelancing Journey?
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
            Join thousands of freelancers who are already earning on Freelanco.
          </Typography>
          <Button
            variant="contained"
            size="large"
            component={Link}
            to={isAuthenticated ? '/dashboard' : '/register'}
            sx={{ px: 4, py: 1.5 }}
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Sign Up Now'}
          </Button>
        </Paper>
      </Container>
    </Box>
  );
};

export default Home;
