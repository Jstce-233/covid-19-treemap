
// Global variables
let monthlyData = {};
let allMonths = [];
let allContinents = [];
let currentZoom = 1;

// Load data and initialize
async function initializeVisualization() {
    try {
        console.log('Initializing visualization...');

        // Fetch monthly COVID data from Flask
        const response = await fetch('/api/covid-monthly');
        monthlyData = await response.json();

        console.log('Loaded monthly data:', Object.keys(monthlyData).length, 'months');

        // Extract unique months and continents
        allMonths = Object.keys(monthlyData).sort();
        
        // Get all continents from the latest month
        const latestMonth = allMonths[allMonths.length - 1];
        const continentSet = new Set();
        monthlyData[latestMonth].forEach(country => {
            continentSet.add(country.continent);
        });
        allContinents = Array.from(continentSet).sort();

        console.log('Months:', allMonths);
        console.log('Continents:', allContinents);

        // Populate dropdown menus
        populateMonthDropdown();
        populateContinentDropdown();

        // Set default selections and draw
        document.getElementById('month-select').value = latestMonth;
        document.getElementById('continent-select').value = '';

        // Draw initial treemap
        updateTreemap();

        // Add event listeners
        document.getElementById('month-select').addEventListener('change', updateTreemap);
        document.getElementById('continent-select').addEventListener('change', updateTreemap);

    } catch (error) {
        console.error('Error initializing visualization:', error);
        document.getElementById('treemap-container').innerHTML = 
            '<p style="color: red; padding: 20px;">Error: ' + error.message + '</p>';
    }
}

// Populate month dropdown
function populateMonthDropdown() {
    const select = document.getElementById('month-select');
    
    allMonths.forEach(month => {
        const option = document.createElement('option');
        option.value = month;
        
        // Format month nicely (2020-01 -> January 2020)
        const [year, monthNum] = month.split('-');
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                          'July', 'August', 'September', 'October', 'November', 'December'];
        option.textContent = monthNames[parseInt(monthNum) - 1] + ' ' + year;
        
        select.appendChild(option);
    });
}

// Populate continent dropdown
function populateContinentDropdown() {
    const select = document.getElementById('continent-select');
    
    // First option is already there (All Continents)
    allContinents.forEach(continent => {
        const option = document.createElement('option');
        option.value = continent;
        option.textContent = continent;
        select.appendChild(option);
    });
}

// Update treemap when month or continent changes
function updateTreemap() {
    const selectedMonth = document.getElementById('month-select').value;
    const selectedContinent = document.getElementById('continent-select').value;

    if (!selectedMonth) {
        console.log('Please select a month');
        return;
    }

    console.log('Updating treemap for', selectedMonth, 'continent:', selectedContinent || 'all');

    // Get data for selected month
    let data = monthlyData[selectedMonth];

    // Filter by continent if selected
    if (selectedContinent) {
        data = data.filter(d => d.continent === selectedContinent);
    }

    // Reset zoom when data changes
    currentZoom = 1;
    
    // Draw the treemap
    drawTreemap(data, selectedMonth);
}

// Draw treemap using D3
function drawTreemap(data, month) {
    // Set dimensions
    const container = document.getElementById('treemap-container');
    const width = container.offsetWidth;
    const height = 700;

    // Clear previous SVG
    d3.select('#treemap').selectAll('*').remove();

    const svg = d3.select('#treemap')
        .attr('width', width)
        .attr('height', height)
        .style('overflow', 'auto');

    // Create a group for zooming/panning
    const g = svg.append('g');

    // Create hierarchical data structure for treemap
    const root = d3.hierarchy({
        name: 'COVID-19',
        children: data
    })
    .sum(d => Math.sqrt(d.cases))  // Use square root for balanced sizing
    .sort((a, b) => b.value - a.value);

    // Create treemap layout
    const treemap = d3.treemap()
        .size([width, height])
        .paddingTop(0)
        .paddingRight(2)
        .paddingBottom(2)
        .paddingLeft(2);

    treemap(root);

    // Create color scale for death rate
    const deathRates = data.map(d => {
        if (d.cases > 0) {
            return (d.deaths / d.cases) * 100;
        }
        return 0;
    });

    const maxDeathRate = Math.max(...deathRates);
    const colorScale = d3.scaleLinear()
        .domain([0, maxDeathRate])
        .range(['#1733d0', '#9e0b0b']);

    // Draw cells
    const cells = g.selectAll('g')
        .data(root.leaves())
        .enter()
        .append('g')
        .attr('transform', d => `translate(${d.x0},${d.y0})`);

    // Draw rectangles
    cells.append('rect')
        .attr('class', 'treemap-cell')
        .attr('width', d => d.x1 - d.x0)
        .attr('height', d => d.y1 - d.y0)
        .style('fill', d => {
            const deathRate = d.data.cases > 0 ? (d.data.deaths / d.data.cases) * 100 : 0;
            return colorScale(deathRate);
        })
        .on('mouseover', function(event, d) {
            d3.select(this)
                .style('opacity', '0.8');
            
            // Show tooltip
            showTooltip(event, d.data);
        })
        .on('mouseout', function() {
            d3.select(this).style('opacity', '1');
            hideTooltip();
        })
        .on('click', function(event, d) {
            showCountryDetails(d.data);
        });

    // Draw country names
    cells.append('text')
        .attr('class', 'treemap-label')
        .attr('x', d => (d.x1 - d.x0) / 2)
        .attr('y', d => (d.y1 - d.y0) / 2 - 10)
        .attr('width', d => d.x1 - d.x0)
        .style('fill', 'white')
        .style('text-shadow', '1px 1px 3px rgba(0,0,0,0.5)')
        .text(d => d.data.country)
        .style('font-size', d => {
            const width = d.x1 - d.x0;
            return Math.min(14, width / 8) + 'px';
        });

    // Draw case numbers
    cells.append('text')
        .attr('class', 'treemap-value')
        .attr('x', d => (d.x1 - d.x0) / 2)
        .attr('y', d => (d.y1 - d.y0) / 2 + 10)
        .attr('width', d => d.x1 - d.x0)
        .style('fill', 'white')
        .style('text-shadow', '1px 1px 3px rgba(0,0,0,0.5)')
        .text(d => d.data.cases.toLocaleString())
        .style('font-size', d => {
            const width = d.x1 - d.x0;
            return Math.min(12, width / 10) + 'px';
        });

   // Add zoom/pan functionality
    const zoom = d3.zoom()
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
        });

    svg.call(zoom);
    // Reset zoom button
    const resetBtn = document.createElement('button');
    resetBtn.textContent = ' Reset Zoom';
    resetBtn.style.position = 'right';
    resetBtn.style.top = '10px';
    resetBtn.style.right = '10px';
    resetBtn.style.padding = '8px 16px';
    resetBtn.style.background = '#667eea';
    resetBtn.style.color = 'white';
    resetBtn.style.border = 'none';
    resetBtn.style.borderRadius = '6px';
    resetBtn.style.cursor = 'pointer';
    resetBtn.style.zIndex = '100';
    resetBtn.onclick = () => {
        svg.transition().duration(750).call(
            zoom.transform,
            d3.zoomIdentity
        );
    };

    container.style.position = 'relative';
    container.appendChild(resetBtn);

    console.log('Treemap drawn with', data.length, 'countries');
}

// Show tooltip on hover
function showTooltip(event, data) {
    const deathRate = data.cases > 0 ? ((data.deaths / data.cases) * 100).toFixed(2) : 0;
    
    const tooltip = document.createElement('div');
    tooltip.id = 'tooltip';
    tooltip.style.position = 'fixed';
    tooltip.style.background = 'rgba(0, 0, 0, 0.9)';
    tooltip.style.color = 'white';
    tooltip.style.padding = '12px';
    tooltip.style.borderRadius = '6px';
    tooltip.style.fontSize = '13px';
    tooltip.style.zIndex = '1000';
    tooltip.style.pointerEvents = 'none';
    tooltip.innerHTML = `
        <strong>${data.country}</strong><br>
        Cases: ${data.cases.toLocaleString()}<br>
        Deaths: ${data.deaths.toLocaleString()}<br>
        Death Rate: ${deathRate}%
    `;
    
    document.body.appendChild(tooltip);
    
    tooltip.style.left = (event.pageX + 10) + 'px';
    tooltip.style.top = (event.pageY + 10) + 'px';
}

// Hide tooltip
function hideTooltip() {
    const tooltip = document.getElementById('tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// Show detailed country info (clicked on a tile)
function showCountryDetails(data) {
    const deathRate = data.cases > 0 ? ((data.deaths / data.cases) * 100).toFixed(2) : 0;
    const casesPer100k = data.population > 0 ? ((data.cases / data.population) * 100000).toFixed(0) : 0;
    
    alert(`
${data.country}
Continent: ${data.continent}

Cases: ${data.cases.toLocaleString()}
Deaths: ${data.deaths.toLocaleString()}
Death Rate: ${deathRate}%

Population: ${data.population.toLocaleString()}
Cases per 100k: ${casesPer100k}
    `);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initializeVisualization);