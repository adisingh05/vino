const drinksData = [
    // Wines
    {
        id: 1,
        category: 'wine',
        type: 'Red Wine',
        brand: 'Château Margaux',
        name: 'Premier Grand Cru Classé',
        price: '$850',
        taste: ['Blackcurrant', 'Violet', 'Tobacco'],
        texture: 'Velvety and full-bodied',
        image: 'assets/red.png',
        description: 'A legendary Bordeaux wine known for its elegance and complexity.'
    },
    {
        id: 2,
        category: 'wine',
        type: 'White Wine',
        brand: 'Cloudy Bay',
        name: 'Sauvignon Blanc',
        price: '$35',
        taste: ['Lime', 'Grapefruit', 'Passionfruit'],
        texture: 'Crisp and vibrant',
        image: 'assets/white.png',
        description: 'The wine that put New Zealand Sauvignon Blanc on the map.'
    },
    {
        id: 3,
        category: 'wine',
        type: 'Rosé',
        brand: 'Whispering Angel',
        name: 'Côtes de Provence Rosé',
        price: '$25',
        taste: ['Strawberry', 'Peach', 'Rose Petal'],
        texture: 'Silky and refreshing',
        image: 'assets/rose.png',
        description: 'The benchmark for Provence Rosé, pale and sophisticated.'
    },
    {
        id: 4,
        category: 'wine',
        type: 'Sparkling',
        brand: 'Dom Pérignon',
        name: 'Vintage 2012',
        price: '$250',
        taste: ['Toasted Almond', 'White Flower', 'Brioche'],
        texture: 'Creamy effervescence',
        image: 'assets/sparkling.png',
        description: 'Only created in the best years, a symbol of luxury.'
    },
    // Beers
    {
        id: 5,
        category: 'beer',
        type: 'Lager',
        brand: 'Stella Artois',
        name: 'Belgian Lager',
        price: '$12 (6-pack)',
        taste: ['Malt', 'Hops', 'Crisp'],
        texture: 'Light and refreshing',
        image: 'assets/beer.png',
        description: 'A classic Belgian lager with a floral hop aroma.'
    },
    {
        id: 6,
        category: 'beer',
        type: 'Stout',
        brand: 'Guinness',
        name: 'Draught Stout',
        price: '$10 (4-pack)',
        taste: ['Coffee', 'Chocolate', 'Roasted Malt'],
        texture: 'Smooth and creamy',
        image: 'assets/beer.png', // Using generic beer image
        description: 'The iconic Irish dry stout with a creamy head.'
    },
    {
        id: 7,
        category: 'beer',
        type: 'IPA',
        brand: 'BrewDog',
        name: 'Punk IPA',
        price: '$13 (6-pack)',
        taste: ['Tropical Fruit', 'Caramel', 'Pine'],
        texture: 'Hoppy and bitter',
        image: 'assets/beer.png',
        description: 'A post-modern classic pale ale.'
    },
    // Spirits
    {
        id: 8,
        category: 'spirits',
        type: 'Whiskey',
        brand: 'Macallan',
        name: '12 Year Double Cask',
        price: '$80',
        taste: ['Honey', 'Citrus', 'Ginger'],
        texture: 'Rich and viscous',
        image: 'assets/red.png', // Using dark liquid image
        description: 'The perfect balance of American and European oak sherry seasoned casks.'
    },
    {
        id: 9,
        category: 'spirits',
        type: 'Vodka',
        brand: 'Grey Goose',
        name: 'Original Vodka',
        price: '$45',
        taste: ['Almond', 'Apple', 'Citrus'],
        texture: 'Smooth and clean',
        image: 'assets/white.png', // Using clear liquid image
        description: 'Made from the finest French ingredients.'
    },
    {
        id: 10,
        category: 'spirits',
        type: 'Gin',
        brand: 'Hendrick\'s',
        name: 'Gin',
        price: '$40',
        taste: ['Cucumber', 'Rose', 'Juniper'],
        texture: 'Floral and fresh',
        image: 'assets/white.png',
        description: 'Infused with cucumber and rose petals for a unique flavor.'
    },
    {
        id: 11,
        category: 'spirits',
        type: 'Tequila',
        brand: 'Don Julio',
        name: '1942 Añejo',
        price: '$160',
        taste: ['Vanilla', 'Caramel', 'Agave'],
        texture: 'Silky and warm',
        image: 'assets/white.png', // Tequila can be clear or dark, using clear for now or I could use red for Anejo. Let's stick to white for consistency with "spirits" usually being clear unless specified. Actually 1942 is amber. I'll use red.png for 1942.
        description: 'Celebrated in exclusive cocktail bars, restaurants and nightclubs.'
    },
    {
        id: 12,
        category: 'spirits',
        type: 'Rum',
        brand: 'Zacapa',
        name: 'No. 23',
        price: '$55',
        taste: ['Honey', 'Butterscotch', 'Spiced Oak'],
        texture: 'Complex and sweet',
        image: 'assets/red.png',
        description: 'A blend of rums aged between 6 and 23 years.'
    }
];

// Fix for Tequila image override
drinksData.find(d => d.name === '1942 Añejo').image = 'assets/red.png';

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.querySelector('.wine-grid');
    const filterButtons = document.querySelectorAll('.filter-btn');

    // Function to create card HTML
    const createCard = (drink) => {
        return `
            <article class="wine-card fade-in visible">
                <div class="card-image-wrapper">
                    <img src="${drink.image}" alt="${drink.name}" class="card-image">
                    <div class="price-tag">${drink.price}</div>
                </div>
                <div class="card-content">
                    <div class="card-header">
                        <span class="drink-type">${drink.type}</span>
                        <h3>${drink.brand}</h3>
                        <h4 class="drink-name">${drink.name}</h4>
                    </div>
                    <p class="description">${drink.description}</p>
                    
                    <div class="details-grid">
                        <div class="detail-item">
                            <span class="detail-label">Texture</span>
                            <span class="detail-value">${drink.texture}</span>
                        </div>
                    </div>

                    <div class="tags">
                        ${drink.taste.map(t => `<span class="tag">${t}</span>`).join('')}
                    </div>
                </div>
            </article>
        `;
    };

    // Render function
    const renderDrinks = (category = 'all') => {
        grid.innerHTML = '';
        const filtered = category === 'all'
            ? drinksData
            : drinksData.filter(d => d.category === category);

        filtered.forEach(drink => {
            grid.innerHTML += createCard(drink);
        });
    };

    // Initial render
    renderDrinks();

    // Filter click handlers
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            filterButtons.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            btn.classList.add('active');

            const category = btn.getAttribute('data-filter');
            renderDrinks(category);
        });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
});
