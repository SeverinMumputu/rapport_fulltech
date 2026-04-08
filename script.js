
        // -------------------------------------------------------------
        // 1. DATA GENERATION (Basé sur le prompt pour 26 motards)
        // -------------------------------------------------------------
        const generateData = () => {
            const data = [];
            
            // Helper function
            const addMotard = (zone, brand, exp, km, price, duration, problem) => {
                data.push({ zone, brand, exp, km, price, duration, problem });
            };

            // Beau Marché (8)
            addMotard('Beau Marché', 'Falcao', 5, 150, 45000, 7, 'Crevaison, Surchauffe');
            addMotard('Beau Marché', 'Haojue', 10, 130, 46000, 6, 'Indisponibilité pièces');
            addMotard('Beau Marché', 'Haojue', 25, 180, 64000, 30, 'Crevaison, Surchauffe');
            addMotard('Beau Marché', 'TVS', 12, 140, 74000, 24, 'Crevaison');
            addMotard('Beau Marché', 'Falcao', 6, 140, 45000, 7, 'Crevaison');
            addMotard('Beau Marché', 'TVS', 10, 120, 65000, 17, 'Aucun');
            addMotard('Beau Marché', 'Auto Manas', 2, 100, 35000, 3, 'Mauvaise qualité');
            addMotard('Beau Marché', 'TVS', 15, 110, 70000, 12, 'Aucun');

            // Ngaba (1)
            addMotard('Ngaba', 'Auto Manas', 18, 500, 35000, 6, 'Terrain difficile');

            // Assanef (3)
            addMotard('Assanef', 'TVS', 5, 150, 68000, 18, 'Usure normale');
            addMotard('Assanef', 'TVS', 14, 250, 72000, 15, 'Usure normale');
            addMotard('Assanef', 'TVS', 23, 400, 75000, 12, 'Usure normale');

            // Bokasa (4)
            addMotard('Bokasa', 'TVS', 4, 180, 65000, 5, 'Crevaison');
            addMotard('Bokasa', 'TVS', 8, 200, 70000, 4, 'Crevaison');
            addMotard('Bokasa', 'TVS', 2, 160, 80000, 0.1, 'Crevaison'); // 3 jours
            addMotard('Bokasa', 'Haojue', 11, 150, 55000, 5, 'Crevaison');

            // Huilerie (10)
            for(let i=0; i<7; i++) addMotard('Huilerie', 'TVS', Math.floor(Math.random()*15)+5, Math.floor(Math.random()*150)+100, Math.floor(Math.random()*20000)+55000, Math.floor(Math.random()*5)+4, 'Crevaison, Surchauffe');
            addMotard('Huilerie', 'Nylon', 3, 120, 40000, 3, 'Chauffage');
            addMotard('Huilerie', 'Nylon', 4, 130, 45000, 4, 'Chauffage, Crevaison');
            addMotard('Huilerie', 'Haojue', 9, 160, 60000, 8, 'Crevaison');

            return data;
        };

        const rawData = generateData();

        // -------------------------------------------------------------
        // 2. DATA PROCESSING FUNCTIONS
        // -------------------------------------------------------------
        
        // Brand counts
        const getBrandCounts = (data) => {
            return data.reduce((acc, curr) => {
                acc[curr.brand] = (acc[curr.brand] || 0) + 1;
                return acc;
            }, {});
        };

        // Average Price by Brand
        const getAvgPriceByBrand = (data) => {
            const totals = {};
            const counts = {};
            data.forEach(d => {
                if(!totals[d.brand]) { totals[d.brand] = 0; counts[d.brand] = 0; }
                totals[d.brand] += d.price;
                counts[d.brand]++;
            });
            const avg = {};
            for(let b in totals) avg[b] = Math.round(totals[b] / counts[b]);
            return avg;
        };

        // Generate Ranking (Score based on frequency, duration, inversed problems)
        const generateRankingData = (data) => {
            const stats = {};
            data.forEach(d => {
                if(!stats[d.brand]) stats[d.brand] = { count: 0, duration: 0 };
                stats[d.brand].count++;
                stats[d.brand].duration += d.duration;
            });
            
            const ranking = Object.keys(stats).map(brand => {
                const avgDuration = stats[brand].duration / stats[brand].count;
                // Custom score formula to reflect prompt priorities
                let score = (stats[brand].count * 10) + (avgDuration * 2);
                return { brand, count: stats[brand].count, avgDuration: avgDuration.toFixed(1), score };
            });
            
            return ranking.sort((a,b) => b.score - a.score);
        };

        // -------------------------------------------------------------
        // 3. UI INITIALIZATION & CHARTS
        // -------------------------------------------------------------
        
        // Tailwind Colors for charts
        const chartColors = ['#10b981', '#047857', '#34d399', '#064e3b', '#6ee7b7'];

        document.addEventListener('DOMContentLoaded', () => {
            
            // Remove Loader
            setTimeout(() => {
                const loader = document.getElementById('loader');
                loader.style.opacity = '0';
                loader.style.visibility = 'hidden';
            }, 1000);

            // Navbar Sticky styling
            window.addEventListener('scroll', () => {
                const nav = document.getElementById('navbar');
                if (window.scrollY > 50) {
                    nav.classList.add('bg-white/90', 'backdrop-blur-md', 'shadow-sm');
                    nav.classList.remove('py-2');
                } else {
                    nav.classList.remove('bg-white/90', 'backdrop-blur-md', 'shadow-sm');
                }
            });

            // Counters Animation
            const counters = document.querySelectorAll('.counter');
            const speed = 200; // The lower the slower
            
            const animateCounters = () => {
                counters.forEach(counter => {
                    const updateCount = () => {
                        const target = +counter.getAttribute('data-target');
                        const count = +counter.innerText;
                        const inc = target / speed;
                        if (count < target) {
                            counter.innerText = Math.ceil(count + inc);
                            setTimeout(updateCount, 15);
                        } else {
                            counter.innerText = target;
                        }
                    };
                    updateCount();
                });
            };

            // Scroll Reveal Observer
            const reveals = document.querySelectorAll('.reveal');
            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if(entry.isIntersecting) {
                        entry.target.classList.add('active');
                        // Trigger counter when stats section is revealed
                        if(entry.target.querySelector('.counter')) {
                            animateCounters();
                        }
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });

            reveals.forEach(reveal => revealObserver.observe(reveal));
            // Trigger stats counters immediately since they are near top
            setTimeout(animateCounters, 1200);

            // Init Charts
            initCharts();
            
            // Render Ranking
            renderRanking();

            // Init Filters
            initFilters();
        });

        const initCharts = () => {
            Chart.defaults.font.family = "'Inter', sans-serif";
            Chart.defaults.color = '#64748b';

            // Chart 1: Brands Pie
            const brandCounts = getBrandCounts(rawData);
            new Chart(document.getElementById('brandChart'), {
                type: 'doughnut',
                data: {
                    labels: Object.keys(brandCounts),
                    datasets: [{
                        data: Object.values(brandCounts),
                        backgroundColor: chartColors,
                        borderWidth: 0,
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'right' } },
                    cutout: '70%'
                }
            });

            // Chart 2: Problems (Static interpretation based on text)
            new Chart(document.getElementById('problemsChart'), {
                type: 'pie',
                data: {
                    labels: ['Crevaison', 'Chauffage Chambre', 'Qualité/Usure', 'Indisponibilité'],
                    datasets: [{
                        data: [65, 20, 10, 5],
                        backgroundColor: ['#f59e0b', '#ef4444', '#10b981', '#64748b'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'right' } }
                }
            });

            // Chart 3: Prices Bar
            const avgPrices = getAvgPriceByBrand(rawData);
            new Chart(document.getElementById('priceChart'), {
                type: 'bar',
                data: {
                    labels: Object.keys(avgPrices),
                    datasets: [{
                        label: 'Prix Moyen (FC)',
                        data: Object.values(avgPrices),
                        backgroundColor: '#10b981',
                        borderRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                        x: { grid: { display: false } }
                    },
                    plugins: { legend: { display: false } }
                }
            });
        };

        const renderRanking = () => {
            const rankingData = generateRankingData(rawData);
            const container = document.getElementById('rankingContainer');
            const maxScore = rankingData[0].score;

            let html = '';
            rankingData.forEach((item, index) => {
                const percentage = (item.score / maxScore) * 100;
                let badgeColor = index === 0 ? 'bg-amber-100 text-amber-600' : 
                                 index === 1 ? 'bg-slate-200 text-slate-600' :
                                 index === 2 ? 'bg-orange-100 text-orange-600' : 'bg-slate-50 text-slate-400';
                
                let rankIcon = index < 3 ? `<i class="fa-solid fa-trophy"></i>` : `#${index+1}`;

                html += `
                <div class="flex items-center gap-4 group">
                    <div class="w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center font-bold ${badgeColor} shadow-sm">
                        ${rankIcon}
                    </div>
                    <div class="flex-grow">
                        <div class="flex justify-between items-end mb-1">
                            <span class="font-bold text-dark text-lg">${item.brand}</span>
                            <span class="text-sm text-slate-500 font-semibold">${item.count} utilisateurs (${item.avgDuration} mois moy.)</span>
                        </div>
                        <div class="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                            <div class="bg-brand-500 h-3 rounded-full transition-all duration-1000 group-hover:bg-brand-600" style="width: 0%;" data-width="${percentage}%"></div>
                        </div>
                    </div>
                </div>
                `;
            });

            container.innerHTML = html;

            // Animate progress bars
            setTimeout(() => {
                const bars = container.querySelectorAll('[data-width]');
                bars.forEach(bar => {
                    bar.style.width = bar.getAttribute('data-width');
                });
            }, 500);
        };

        const initFilters = () => {
            const zSelect = document.getElementById('filterZone');
            const bSelect = document.getElementById('filterBrand');
            
            const updateDashboard = () => {
                const zVal = zSelect.value;
                const bVal = bSelect.value;

                let filtered = rawData.filter(d => {
                    return (zVal === 'all' || d.zone === zVal) && (bVal === 'all' || d.brand.includes(bVal));
                });

                // Compute Stats
                if(filtered.length === 0) {
                    document.getElementById('dynExp').innerText = "--";
                    document.getElementById('dynPrice').innerText = "--";
                    document.getElementById('dynProb').innerText = "Aucune donnée";
                    return;
                }

                const avgExp = (filtered.reduce((a, b) => a + b.exp, 0) / filtered.length).toFixed(1);
                const avgPrice = Math.round(filtered.reduce((a, b) => a + b.price, 0) / filtered.length);
                
                // Determine main problem
                const probCounts = {};
                filtered.forEach(d => {
                    let p = d.problem.split(',')[0].trim();
                    probCounts[p] = (probCounts[p] || 0) + 1;
                });
                const mainProb = Object.keys(probCounts).reduce((a, b) => probCounts[a] > probCounts[b] ? a : b);

                // Animate value changes
                animateText('dynExp', `${avgExp} ans`);
                animateText('dynPrice', `${avgPrice.toLocaleString('fr-FR')} FC`);
                animateText('dynProb', mainProb);
            };

            zSelect.addEventListener('change', updateDashboard);
            bSelect.addEventListener('change', updateDashboard);
            
            // Init default
            updateDashboard();
        };

        // Helper to briefly fade out, change text, fade in
        const animateText = (id, newText) => {
            const el = document.getElementById(id);
            el.style.opacity = '0';
            setTimeout(() => {
                el.innerText = newText;
                el.style.transition = 'opacity 0.3s ease';
                el.style.opacity = '1';
            }, 300);
        };