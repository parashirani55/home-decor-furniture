export const CATEGORIES = [
  { id: '1', title: 'Dinning Chairs', image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=400&q=80' },
  { id: '2', title: 'Dining Tables', image: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=400&q=80' },
  { id: '3', title: 'Dinning Sets', image: 'https://images.unsplash.com/photo-1604578762246-41134e37f9cc?auto=format&fit=crop&w=400&q=80' },
  { id: '4', title: 'Jhullas', image: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=400&q=80' },
  { id: '5', title: 'Center Tables', image: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=400&q=80' },
  { id: '6', title: 'Benches', image: 'https://images.unsplash.com/photo-1567225557594-88d73e55f2cb?auto=format&fit=crop&w=400&q=80' },
];

export const PRODUCTS = [
  // Dinning Chairs
  { id: 'C-5001', categoryId: '1', title: 'Dinning Chair', material: 'SAAGWOOD', price: '₹6,000', image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=600&q=80', description: 'Premium Saagwood dining chair', rating: 4.8 },
  { id: 'C-5003', categoryId: '1', title: 'Dinning Chair', material: 'SAAGWOOD', price: '₹8,200', image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=600&q=80', description: 'Premium Saagwood dining chair', rating: 4.5 },
  { id: 'C-5004', categoryId: '1', title: 'Dinning Chair', material: 'SAAGWOOD', price: '₹8,400', image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=600&q=80', description: 'Premium Saagwood dining chair', rating: 4.9 },
  { id: 'C-5005', categoryId: '1', title: 'Dinning Chair', material: 'SAAGWOOD', price: '₹6,200', image: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=600&q=80', description: 'Premium Saagwood dining chair', rating: 4.2 },
  { id: 'C-5007', categoryId: '1', title: 'Dinning Chair', material: 'SAAGWOOD', price: '₹10,000', image: 'https://images.unsplash.com/photo-1581539250439-c96689b516dd?auto=format&fit=crop&w=600&q=80', description: 'Premium Saagwood dining chair', rating: 5.0 },
  { id: 'C-5010', categoryId: '1', title: 'Dinning Chair', material: 'SAAGWOOD', price: '₹7,000', image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=600&q=80', description: 'Premium Saagwood dining chair', rating: 4.6 },
  
  // Dining Tables
  { id: 'FRAME-6001', categoryId: '2', title: 'Dining Table', material: 'SAAGWOOD', price: '₹11,000', size: '4*3', image: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=600&q=80', description: 'Solid Saagwood dining table frame.', rating: 4.7 },
  { id: 'FRAME-6002', categoryId: '2', title: 'Dining Table', material: 'SAAGWOOD', price: '₹13,000', size: '4*3', image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=600&q=80', description: 'Solid Saagwood dining table frame.', rating: 4.5 },
  { id: 'FRAME-6008', categoryId: '2', title: 'Dining Table', material: 'SAAGWOOD', price: '₹16,000', size: '4*3', image: 'https://images.unsplash.com/photo-1604578762246-41134e37f9cc?auto=format&fit=crop&w=600&q=80', description: 'Solid Saagwood dining table frame.', rating: 4.9 },
  { id: 'FRAME-6019', categoryId: '2', title: 'Dining Table', material: 'SAAGWOOD', price: '₹15,000', size: '4*3', image: 'https://images.unsplash.com/photo-1595514535315-2a26569ebfa8?auto=format&fit=crop&w=600&q=80', description: 'Solid Saagwood dining table frame.', rating: 4.8 },

  // Dinning Sets
  { id: 'SET-41000', categoryId: '3', title: 'Dinning Set (4 Seater)', material: 'SAAGWOOD', price: '₹41,000', image: 'https://images.unsplash.com/photo-1617806118233-18e1c0945594?auto=format&fit=crop&w=600&q=80', description: 'Complete 4-seater dining set made from authentic Saagwood. Includes table and 4 premium chairs.', rating: 5.0 },
  { id: 'SET-54400', categoryId: '3', title: 'Dinning Set (6 Seater)', material: 'SAAGWOOD', price: '₹54,400', image: 'https://images.unsplash.com/photo-1604578762246-41134e37f9cc?auto=format&fit=crop&w=600&q=80', description: 'Complete 6-seater dining set made from authentic Saagwood.', rating: 4.9 },
  { id: 'SET-38600', categoryId: '3', title: 'Dinning Set (4 Seater)', material: 'SAAGWOOD', price: '₹38,600', image: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=600&q=80', description: 'Compact and elegant 4-seater dining set.', rating: 4.6 },
  
  // Jhullas
  { id: 'JHULLA-10001', categoryId: '4', title: 'Jhulla with Stand', material: 'SAAGWOOD', price: '₹35,000', size: '4 FOOT', image: 'https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&w=600&q=80', description: 'Traditional handcrafted wooden swing (Jhulla) with sturdy stand.', rating: 4.9 },
  { id: 'JHULLA-10002', categoryId: '4', title: 'Jhulla Seat', material: 'SAAGWOOD', price: '₹24,800', size: '4 FOOT', image: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=600&q=80', description: 'Traditional handcrafted wooden swing seat without stand.', rating: 4.7 },
  { id: 'JHULLA-10004', categoryId: '4', title: 'Premium Jhulla', material: 'SAAGWOOD', price: '₹2,38,000', size: '4 FOOT', image: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80', description: 'Extremely premium handcrafted Jhulla.', rating: 5.0 },

  // Center Tables
  { id: 'CENTER-4001', categoryId: '5', title: 'Center Table', material: 'SAAGWOOD', price: '₹9,000', size: '18*30', image: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=600&q=80', description: 'Elegant center table crafted from premium Saagwood.', rating: 4.5 },
  { id: 'CENTER-4004', categoryId: '5', title: 'Premium Center Table', material: 'SAAGWOOD', price: '₹24,000', image: 'https://images.unsplash.com/photo-1581428982868-e410dd98fc29?auto=format&fit=crop&w=600&q=80', description: 'Luxurious center table with thick Saagwood.', rating: 4.8 },

  // Benches
  { id: 'BENCH-9001', categoryId: '6', title: 'Dining Bench', material: 'SAAGWOOD', price: '₹7,000', image: 'https://images.unsplash.com/photo-1567225557594-88d73e55f2cb?auto=format&fit=crop&w=600&q=80', description: 'Sturdy Saagwood dining bench with padded seating.', rating: 4.6 },
  { id: 'BENCH-9003', categoryId: '6', title: 'Luxury Bench', material: 'SAAGWOOD', price: '₹12,000', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80', description: 'Luxurious Saagwood dining bench with high quality cushioning.', rating: 4.9 },
];
