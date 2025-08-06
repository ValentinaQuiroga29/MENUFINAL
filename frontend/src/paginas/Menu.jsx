// Menu.jsx
import React, { useEffect, useState } from 'react';
import {
  AppBar, Toolbar, Box, Typography, IconButton, Badge, Container,
  CircularProgress, Alert, Button, Paper, Chip, Grid, useTheme,
  useMediaQuery, Avatar, Snackbar, Select, MenuItem, FormControl, InputLabel
} from '@mui/material';
import {
  LunchDining,
  Liquor,
  BakeryDining,
  BrunchDining,
  EmojiFoodBeverage,
  Restaurant,
  Fastfood,
  ShoppingCart,
  FlashOn,
  Storefront,
  RestaurantMenu,
  DinnerDining
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import axios from 'axios';
import { usarCarrito } from '../contexto/CarritoContext';
import { useNavigate } from 'react-router-dom';
import TarjetaPlatillo from '../componentes/TarjetaPlatillo';
import BACKEND_URL from '../config';

const primaryColor = '#FF6B35';
const secondaryColor = '#2C3E50';
const accentColor = '#E74C3C';
const gradientBg = `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`;

export default function Menu() {
  const [platillos, setPlatillos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [snackOpen, setSnackOpen] = useState(false);
  const { agregarAlCarrito, carrito } = usarCarrito();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoading(true);
        const [resPlatillos, resCategorias] = await Promise.all([
          axios.get(`${BACKEND_URL}/platillos`),
          axios.get(`${BACKEND_URL}/categorias`)
        ]);
        setPlatillos(resPlatillos.data);
        setCategorias(resCategorias.data);
      } catch (err) {
        setError('Error al cargar el menú. Verifica el backend.');
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, []);

  const handleAgregar = (platillo) => {
    agregarAlCarrito(platillo);
    setSnackOpen(true);
  };

  const filtrarPlatillos = () => {
    return platillos
      .filter(p => categoriaSeleccionada === 0 || p.id_categoria === categoriaSeleccionada)
      .filter(p => p.nombre.toLowerCase().includes(searchTerm.toLowerCase()));
  };

  const getCategoriaIcon = (nombre) => {
    switch (nombre.toLowerCase()) {
      case 'hamburguesas': return <LunchDining />;
      case 'bebidas': return <Liquor />;
      case 'postres': return <BakeryDining />;
      case 'acompañamientos': return <BrunchDining />;
      case 'entradas': return <Fastfood />;
      case 'ensaladas': return <DinnerDining />;
      default: return <Restaurant />;
    }
  };

  const getCategoriaNombre = (id) => {
    const cat = categorias.find(c => c.id_categoria === id);
    return cat ? cat.nombre : 'Desconocida';
  };

  // Muestra un loader moderno mientras se cargan los datos
  if (loading) {
    return (
      <Box sx={{
        minHeight: '100vh',
        background: gradientBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 3
      }}>
        <Box sx={{
          background: 'rgba(255,255,255,0.95)',
          borderRadius: 4,
          p: 4,
          boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <CircularProgress 
            size={80} 
            sx={{ 
              color: primaryColor,
              mb: 2
            }} 
          />
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: '#333' }}>
            Preparando tu experiencia Boom Burger
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Cargando menú digital...
          </Typography>
        </Box>
      </Box>
    );
  }

  // Muestra un mensaje de error moderno si ocurre un problema
  if (error) {
    return (
      <Box sx={{
        minHeight: '100vh',
        background: gradientBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Container maxWidth="md">
          <Paper sx={{
            p: 4,
            textAlign: 'center',
            background: 'rgba(255,255,255,0.95)',
            borderRadius: 4,
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
          }}>
            <FlashOn sx={{ fontSize: 80, color: accentColor, mb: 3 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, color: '#333' }}>
              ¡Ups! Algo salió mal
            </Typography>
            <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Verifica que el backend esté corriendo en http://localhost:5000
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button 
                variant="contained" 
                onClick={cargarDatos} 
                sx={{ 
                  fontWeight: 600,
                  background: gradientBg,
                  '&:hover': { transform: 'translateY(-2px)' },
                  transition: 'all 0.3s ease'
                }}
              >
                Reintentar
              </Button>
              <Button 
                variant="outlined" 
                onClick={() => window.location.reload()} 
                sx={{ 
                  fontWeight: 600,
                  borderColor: primaryColor,
                  color: primaryColor,
                  '&:hover': { 
                    borderColor: accentColor,
                    color: accentColor,
                    transform: 'translateY(-2px)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                Recargar página
              </Button>
            </Box>
          </Paper>
        </Container>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: gradientBg }}>
        <CircularProgress size={80} sx={{ color: 'white' }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Container sx={{ py: 5 }}>
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
          <FlashOn sx={{ fontSize: 60, color: accentColor, mb: 2 }} />
          <Typography variant="h5" gutterBottom>{error}</Typography>
          <Button variant="contained" onClick={() => window.location.reload()}>Recargar</Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <AppBar position="sticky" sx={{ background: 'white', color: secondaryColor }}>
        <Toolbar>
          <Avatar 
            alt="Boom Burger Logo"
            src="/img/logo-final.png"
            sx={{ 
              width: 48, 
              height: 48, 
              mr: 2 
            }} 
          />
          <Typography 
            variant="h6" 
            sx={{ 
              flexGrow: 1, 
              fontWeight: 700, 
              color: primaryColor,
              fontFamily: 'Montserrat, sans-serif'
            }}
          >
            Boom Burger
          </Typography>
          <IconButton color="inherit" onClick={() => navigate('/carrito')}>
            <Badge badgeContent={carrito.length} color="error">
              <ShoppingCart />
            </Badge>
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Hero Section con Logo */}
      <Box
        component={motion.div}
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        sx={{
          width: '100%',
          height: 'auto',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          overflow: 'hidden',
          px: { xs: 2, sm: 4, md: 6 },
          py: { xs: 6, sm: 8, md: 10 },
          minHeight: { xs: '50vh', sm: '60vh', md: '70vh' }
        }}
      >
        <img
          src="/img/logo-final.png"
          alt="Boom Burger"
          style={{
            width: '100%',
            maxWidth: '90%',
            height: 'auto',
            objectFit: 'contain'
          }}
        />
      </Box>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Paper sx={{
          p: 2,
          mb: 3,
          background: 'white',
          borderRadius: 2,
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <img 
                src="/img/logo-final.png" 
                alt="Boom Burger Logo" 
                style={{ width: '32px', height: '32px' }} 
              />
              <Typography 
                variant="h6" 
                sx={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                Categorías
              </Typography>
            </Box>
          </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <FormControl fullWidth sx={{ maxWidth: 400 }}>
              <InputLabel id="select-categoria-label" sx={{ fontWeight: 600 }}>
                Categoría
              </InputLabel>
              <Select
                labelId="select-categoria-label"
                value={categoriaSeleccionada}
                label="Categoría"
                onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                sx={{
                  borderRadius: 3,
                  backgroundColor: '#fff',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  fontWeight: 600,
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(0,0,0,0.2)',
                    borderWidth: '2px'
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: primaryColor
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: primaryColor,
                    borderWidth: '2px'
                  }
                }}
              >
                <MenuItem value={0} sx={{ fontWeight: 600, py: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Restaurant sx={{ color: primaryColor }} />
                    Todas las categorías
                  </Box>
                </MenuItem>
                {categorias.map(categoria => (
                  <MenuItem 
                    key={categoria.id_categoria} 
                    value={categoria.id_categoria}
                    sx={{ 
                      fontWeight: 600, 
                      py: 2,
                      '&:hover': {
                        backgroundColor: 'rgba(255, 107, 53, 0.1)'
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getCategoriaIcon(categoria.nombre)}
                      {categoria.nombre}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Paper>

        <Typography variant="subtitle1" sx={{ mb: 2, textAlign: 'center' }}>
          {filtrarPlatillos().length} resultado{filtrarPlatillos().length !== 1 ? 's' : ''}{categoriaSeleccionada !== 0 && ` en ${getCategoriaNombre(categoriaSeleccionada)}`}
        </Typography>

        {filtrarPlatillos().length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6">No se encontraron platillos.</Typography>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {filtrarPlatillos().map(platillo => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={platillo.id_platillo}>
                <TarjetaPlatillo platillo={platillo} onAgregar={handleAgregar} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <Snackbar
        open={snackOpen}
        autoHideDuration={2000}
        onClose={() => setSnackOpen(false)}
        message="🛒 Agregado al carrito"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
