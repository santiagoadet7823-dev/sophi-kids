export const CATEGORIES = [
  { id: 'bebes',   label: 'Bebés',   emoji: '🧸', soft: 'var(--yellow-soft)' },
  { id: 'nenas',   label: 'Nenas',   emoji: '🎀', soft: 'var(--pink-soft)' },
  { id: 'varones', label: 'Varones', emoji: '🚂', soft: 'var(--blue-soft)' },
  { id: 'bazar',   label: 'Bazar',   emoji: '🧶', soft: 'var(--green-soft)' },
  { id: 'ofertas', label: 'Ofertas', emoji: '💛', soft: 'var(--yellow-soft)' },
]

export const SEED_STORE = {
  name:        'Sophi Kidds',
  tagline:     'Indumentaria infantil & Bazar',
  whatsapp:    '5493877404245',
  instagram:   '@sophi.kidds',
  heroTitle:   'Ropita con amor para los más chiquitos',
  heroPromo:   '3 cuotas sin interés',
  heroImageUrl: null,
  zonaEnvio:   'Todo el país',
  costoEnvio:  'A coordinar según destino',
  retiroLocal: 'Retiro en local sin cargo',
}

export const SEED_PRODUCTS = [
  { id:'p1',  name:'Conjunto Sophi camel',     cat:'nenas',   price:24500,           talles:['2','4','6'],              out:['6'],    badge:'nuevo',  featured:true,  desc:'Blusa de algodón con cuello bordado y broderie, más pollera de gabardina camel. Súper combinable y abrigado para el entretiempo.',   imageUrl:null, imageUrls:[] },
  { id:'p2',  name:'Vestido verde campo',       cat:'nenas',   price:21900,           talles:['3','4','6','8'],          out:[],       badge:'nuevo',  featured:true,  desc:'Vestido de lino verde con tiritas cruzadas y florcitas bordadas. Liviano, fresco y con muchísima onda.',                              imageUrl:null, imageUrls:[] },
  { id:'p3',  name:'Buzo rayado Sol',           cat:'varones', price:16800,           talles:['4','6','8','10'],         out:[],       badge:'nuevo',  featured:true,  desc:'Buzo de algodón frisado con rayas y un solcito bordado en el pecho. Viene en celeste y azul.',                                       imageUrl:null, imageUrls:[] },
  { id:'p4',  name:'Vestido gris margaritas',   cat:'nenas',   price:20500, was:26000, talles:['2','4','6','8'],         out:['2'],    badge:'oferta', featured:true,  desc:'Vestido de pana finita gris con volados y bolsillitos. Detalle de margaritas bordadas. ¡Una ternura!',                              imageUrl:null, imageUrls:[] },
  { id:'p5',  name:'Body beba algodón pima',    cat:'bebes',   price:8500,            talles:['0-3m','3-6m','6-9m','9-12m'], out:[], badge:null,    featured:false, desc:'Body de algodón pima ultra suave, con broches a presión. Ideal para todos los días.',                                              imageUrl:null, imageUrls:[] },
  { id:'p6',  name:'Conjunto osito bebé',       cat:'bebes',   price:13900,           talles:['0-3m','3-6m','6-9m'],    out:[],       badge:'nuevo',  featured:false, desc:'Conjunto de body manga larga + ranita con orejitas de osito. Algodón abrigado y muy mimoso.',                                       imageUrl:null, imageUrls:[] },
  { id:'p7',  name:'Camperita corderito',       cat:'bebes',   price:19500, was:24900, talles:['6-9m','9-12m','12-18m'], out:[],      badge:'oferta', featured:false, desc:'Camperita de corderito con capucha y orejitas. Calentita y suave para el invierno.',                                                 imageUrl:null, imageUrls:[] },
  { id:'p8',  name:'Remera dino aventura',      cat:'varones', price:9800,            talles:['2','4','6','8'],          out:[],       badge:null,    featured:false, desc:'Remera de jersey con estampa de dino. Algodón fresco para correr todo el día.',                                                      imageUrl:null, imageUrls:[] },
  { id:'p9',  name:'Bermuda gabardina',         cat:'varones', price:12500,           talles:['4','6','8','10'],         out:['10'],   badge:null,    featured:false, desc:'Bermuda de gabardina con cintura ajustable y bolsillos. Resistente y cómoda.',                                                        imageUrl:null, imageUrls:[] },
  { id:'p10', name:'Vestido celeste vuelo',      cat:'nenas',   price:17900,           talles:['3','4','6'],              out:[],       badge:null,    featured:false, desc:'Vestido de algodón celeste con mucho vuelo y mangas farol. Perfecto para cumples.',                                                   imageUrl:null, imageUrls:[] },
  { id:'p11', name:'Set vinchas & moños',       cat:'bazar',   price:4200,            talles:['Único'],                  out:[],       badge:null,    featured:false, desc:'Set de 3 vinchas con moños de gasa en tonos pastel. El toque final ideal.',                                                          imageUrl:null, imageUrls:[] },
  { id:'p12', name:'Mantita de apego osito',    cat:'bazar',   price:11900,           talles:['Único'],                  out:[],       badge:'nuevo', featured:false, desc:'Mantita de apego de plush con osito. Suavecita, lavable y la compañera ideal para dormir.',                                          imageUrl:null, imageUrls:[] },
  { id:'p13', name:'Set babero + gorrito',      cat:'bazar',   price:6800,            talles:['Único'],                  out:[],       badge:null,    featured:false, desc:'Set de babero impermeable y gorrito de algodón a juego. Varios diseños.',                                                            imageUrl:null, imageUrls:[] },
  { id:'p14', name:'Jardinero jean nena',       cat:'nenas',   price:18500, was:22900, talles:['2','4','6','8'],         out:[],       badge:'oferta', featured:false, desc:'Jardinero de jean suave con bordado de corazón. Combina con todo.',                                                                  imageUrl:null, imageUrls:[] },
]

export const SEED_PROMOS = [
  { id:'pr1', title:'Semana del Bebé',         sub:'20% OFF en toda la categoría Bebés',        from:'10 jun',    to:'16 jun',  active:true,  bg:'linear-gradient(120deg, #e7af36, #d98f3a)' },
  { id:'pr2', title:'3 cuotas sin interés',    sub:'En compras desde $20.000',                  from:'Todo junio', to:'30 jun', active:true,  bg:'linear-gradient(120deg, #91bd68, #6fa356)' },
  { id:'pr3', title:'Liquidación de invierno', sub:'Hasta 30% en abrigos seleccionados',        from:'—',         to:'—',       active:false, bg:'linear-gradient(120deg, #ef9bbd, #e87aa6)' },
]

export const SEED_USTEDES = [
  { id:'u1', nm:'Caro & Emma', q:'Hermoso todo, llegó rapidísimo. ¡Gracias Marisol! 💛', imageUrl:null, order:0 },
  { id:'u2', nm:'Vicky',       q:'La calidad es increíble, Mati no se lo quiere sacar 🚂',  imageUrl:null, order:1 },
  { id:'u3', nm:'Flor',        q:'Mi compra favorita del mes, atención de 10 🎀',            imageUrl:null, order:2 },
  { id:'u4', nm:'Roxana',      q:'Todo divino y con tanto amor. Recomiendo mil 🧸',          imageUrl:null, order:3 },
  { id:'u5', nm:'Belu',        q:'El vestidito le quedó precioso a Juana 🌼',               imageUrl:null, order:4 },
  { id:'u6', nm:'Dai',         q:'Súper atenta y los envíos llegan perfecto 📦',             imageUrl:null, order:5 },
]
