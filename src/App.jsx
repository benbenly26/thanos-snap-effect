import { useRef, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Container,
  Stack,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import html2canvas from 'html2canvas';

const REPETITION_COUNT = 2;
const FRAME_COUNT = 96;

function generateFrames(sourceCanvas, frameCount = FRAME_COUNT) {
  const { width, height } = sourceCanvas;
  const sourceContext = sourceCanvas.getContext('2d');
  const originalData = sourceContext.getImageData(0, 0, width, height);
  const imageDatas = Array.from({ length: frameCount }, () =>
    sourceContext.createImageData(width, height),
  );

  for (let x = 0; x < width; x += 1) {
    for (let y = 0; y < height; y += 1) {
      for (let i = 0; i < REPETITION_COUNT; i += 1) {
        const frameIndex = Math.floor(
          frameCount * (Math.random() + (2 * x) / width) / 3,
        );
        const pixelIndex = (y * width + x) * 4;
        for (let offset = 0; offset < 4; offset += 1) {
          imageDatas[frameIndex].data[pixelIndex + offset] =
            originalData.data[pixelIndex + offset];
        }
      }
    }
  }

  return imageDatas.map((data) => {
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = width;
    frameCanvas.height = height;
    frameCanvas.classList.add('disintegration-frame');
    frameCanvas.getContext('2d').putImageData(data, 0, 0);
    return frameCanvas;
  });
}

const cards = [
  {
    title: 'Starter',
    price: '$19',
    description: 'Best for personal projects and small launches.',
    tag: 'Popular',
  },
  {
    title: 'Growth',
    price: '$49',
    description: 'Scale your app with better performance and support.',
    tag: 'Team',
  },
  {
    title: 'Enterprise',
    price: '$99',
    description: 'Advanced security and dedicated onboarding.',
    tag: 'Advanced',
  },
];

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0057b8' },
    secondary: { main: '#ff7a18' },
    background: { default: '#f4f7fb' },
  },
  typography: {
    fontFamily: '"Poppins", "Segoe UI", sans-serif',
  },
  shape: {
    borderRadius: 16,
  },
});

function App() {
  const cardRefs = useRef({});
  const [disintegratedCards, setDisintegratedCards] = useState(new Set());

  const handleDisintegrate = async (cardKey) => {
    if (disintegratedCards.has(cardKey)) {
      return;
    }

    const cardElement = cardRefs.current[cardKey];
    if (!cardElement) {
      return;
    }

    const hostElement = cardElement.parentElement;
    if (!hostElement) {
      return;
    }

    const snapshotCanvas = await html2canvas(cardElement, {
      backgroundColor: null,
      scale: 1,
      useCORS: true,
    });

    const frames = generateFrames(snapshotCanvas);
    const container = document.createElement('div');
    container.classList.add('disintegration-container');

    frames.forEach((frame, index) => {
      frame.style.transitionDelay = `${(1.35 * index) / frames.length}s`;
      container.appendChild(frame);
    });

    hostElement.appendChild(container);

    setDisintegratedCards((previous) => {
      const next = new Set(previous);
      next.add(cardKey);
      return next;
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        frames.forEach((frame) => {
          const randomRadian = 2 * Math.PI * (Math.random() - 0.5);
          frame.style.transform = `rotate(${15 * (Math.random() - 0.5)}deg) translate(${60 * Math.cos(randomRadian)}px, ${30 * Math.sin(randomRadian)}px) rotate(${15 * (Math.random() - 0.5)}deg)`;
          frame.style.opacity = '0';
        });
      });
    });

    window.setTimeout(() => {
      container.remove();
    }, 2600);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: '100vh',
          py: 8,
          background:
            'linear-gradient(150deg, rgba(0,87,184,0.08), rgba(255,122,24,0.12))',
        }}
      >
        <Container maxWidth="lg" className="px-4">
          <Stack spacing={2} className="text-center mb-5">
            <Typography variant="overline" color="primary" fontWeight={700}>
              Modern UI
            </Typography>
            <Typography variant="h3" fontWeight={700}>
              Bootstrap + Material UI Cards
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Clean responsive cards with solid spacing, typography, and actions.
            </Typography>
          </Stack>

          <Grid container spacing={3} className="justify-content-center">
            {cards.map((item) => (
              <Grid key={item.title} size={{ xs: 12, sm: 6, md: 4 }}>
                <Box className="disintegration-host">
                <Card
                  ref={(element) => {
                    cardRefs.current[item.title] = element;
                  }}
                  elevation={0}
                  sx={{
                    height: '100%',
                    border: '1px solid #e4e9f2',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    visibility: disintegratedCards.has(item.title)
                      ? 'hidden'
                      : 'visible',
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)',
                    },
                  }}
                >
                  <CardContent>
                    <Chip
                      label={item.tag}
                      color="secondary"
                      size="small"
                      sx={{ mb: 2, fontWeight: 600 }}
                    />
                    <Typography variant="h5" fontWeight={700} gutterBottom>
                      {item.title}
                    </Typography>
                    <Typography variant="h4" color="primary" fontWeight={700}>
                      {item.price}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {item.description}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ px: 2, pb: 2 }}>
                    <Button
                      variant="contained"
                      fullWidth
                      disabled={disintegratedCards.has(item.title)}
                      onClick={() => {
                        handleDisintegrate(item.title);
                      }}
                    >
                      Get Started
                    </Button>
                  </CardActions>
                </Card>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;
