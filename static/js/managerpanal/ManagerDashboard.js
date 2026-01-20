// function animateTotals() {
//     // Select all elements with the "count-up" class
//     const counters = document.querySelectorAll(".count-up");

//     // Loop through each counter
//     counters.forEach(counter => {
//         const target = parseInt(counter.getAttribute("data-target"), 10); // Get the target number

//         gsap.to(counter, {
//             duration: 5, // Duration in seconds
//             innerHTML: target, // Target number
//             snap: { innerHTML: 1 }, // Ensure it rounds to integers
//             onUpdate: function () {
//                 counter.textContent = Math.round(this.targets()[0].innerHTML).toLocaleString();
//             }
//         });
//     });
// }


// function animateTotals() {
//     // Select all elements with the "count-up" class
//     const counters = document.querySelectorAll(".count-up");

//     // Loop through each counter
//     counters.forEach(counter => {
//         const target = parseFloat(counter.getAttribute("data-target")); // Get the target number as a float

//         gsap.to(counter, {
//             duration: 5, // Duration in seconds
//             innerHTML: target, // Target number
//             snap: { innerHTML: 0.01 }, // Round to two decimal places during animation
//             onUpdate: function () {
//                 // Format as float with 2 decimal places
//                 const formattedValue = parseFloat(this.targets()[0].innerHTML).toFixed(2);
//                 counter.textContent = formattedValue.toLocaleString(); // Update counter text
//             }
//         });
//     });
// }

function animateTotals() {
    // Select all elements with the "count-up" class
    const counters1 = document.querySelectorAll(".count-up-float");

    // Loop through each counter
    counters1.forEach(counter => {
        const target = parseFloat(counter.getAttribute("data-target")); // Get the target number as a float

        gsap.to(counter, {
            duration: 1, // Duration in seconds
            innerHTML: target, // Target number
            snap: { innerHTML: 0.01 }, // Round to two decimal places during animation
            onUpdate: function () {
                // Format as float with 2 decimal places
                const formattedValue = parseFloat(this.targets()[0].innerHTML).toFixed(2);
                counter.textContent = formattedValue.toLocaleString(); // Update counter text
            }
        });
    });

    // Select all elements with the "count-up" class
    const counters2 = document.querySelectorAll(".count-up");

    // Loop through each counter
    counters2.forEach(counter => {
        const target = parseFloat(counter.getAttribute("data-target")); // Get the target number as a float

        gsap.to(counter, {
            duration: 1, // Duration in seconds
            innerHTML: target, // Target number
            snap: { innerHTML: 1 }, // Round to two decimal places during animation
            onUpdate: function () {
                // Format as float with 2 decimal places
                const formattedValue = this.targets()[0].innerHTML;
                counter.textContent = formattedValue.toLocaleString(); // Update counter text
            }
        });
    });
}


// function animateScroll() {
//     gsap.registerPlugin(ScrollTrigger);

//     // Select your scrollable container
//     const container = document.querySelector('.scrollable-container');

//     // Select all elements with the "scroll-animate" class inside the container
//     const scrollElements = container.querySelectorAll('.scroll-animate');

//     // Loop through each element and create a ScrollTrigger animation
//     scrollElements.forEach((element, index) => {
//         gsap.fromTo(
//             element,
//             { opacity: 0, y: 50 }, // Initial state
//             {
//                 opacity: 1,
//                 y: 0,
//                 duration: 1,
//                 ease: "power2.out",
//                 scrollTrigger: {
//                     trigger: element,
//                     scroller: container, // Specify the scrollable container
//                     start: "top 95%", // Animation starts when top of element is 80% of container viewport
//                     end: "top 50%", // Animation ends when top of element is 50% of container viewport
//                     toggleActions: "play none none reverse", // Play animation on enter, reverse on leave
//                     markers: false, // Set to true for debugging
//                     id: `scroll-item-${index}` // Unique ID for debugging
//                 }
//             }
//         );
//     });
// }
function animateScroll() {
    gsap.registerPlugin(ScrollTrigger);

    // Select your scrollable container
    const scrollable_container = document.querySelector('.scrollable-container');

    // Select all elements with the "scroll-animate" class inside the container
    const scrollable_container_scrollElements = scrollable_container.querySelectorAll('.scroll-animate');

    // Loop through each element and create a ScrollTrigger animation
    scrollable_container_scrollElements.forEach((element, index) => {
        gsap.fromTo(
            element,
            { opacity: 0, y: 50 }, // Initial state
            {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: element,
                    scroller: scrollable_container, // Specify the scrollable container
                    start: "top 95%", // Animation starts when top of element is 80% of container viewport
                    end: "top 50%", // Animation ends when top of element is 50% of container viewport
                    toggleActions: "play none none reverse", // Play animation on enter, reverse on leave
                    markers: false, // Set to true for debugging
                    id: `scroll-item-${index}` // Unique ID for debugging
                }
            }
        );
    });

    // Select your scrollable container
    const stations_parent = document.querySelector('.stations-parent');

    // Select all elements with the "scroll-animate" class inside the container
    const stations_parent_scrollElements = stations_parent.querySelectorAll('.scroll-animate');

    // Loop through each element and create a ScrollTrigger animation
    stations_parent_scrollElements.forEach((element, index) => {
        gsap.fromTo(
            element,
            { opacity: 0, y: 50 }, // Initial state
            {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: element,
                    scroller: stations_parent, // Specify the scrollable container
                    start: "top 95%", // Animation starts when top of element is 80% of container viewport
                    end: "top 50%", // Animation ends when top of element is 50% of container viewport
                    toggleActions: "play none none reverse", // Play animation on enter, reverse on leave
                    markers: false, // Set to true for debugging
                    id: `scroll-item-${index}` // Unique ID for debugging
                }
            }
        );
    });
}

// function getCurrentShift() {
//     $.ajax({
//         url: "/managerpanal/dashboard/shift/current/api/",
//         method: "GET",
//         dataType: "json",
//         data: {},
//         success: function (t) {
//             console.log(t);
//             if(t.status !== 'No Get'){
//                 drawShiftDashboard(t);
//             }else{
//                 setTimeout(() => {
//                     swal("Shift Warning", "There is no shift till now.", {
//                         icon: "warning",
//                         buttons: false,
//                         timer: 3000
//                     });
//                 }, 2000);
//             }
//         },
//     });
// }
function getCurrentShift() {
    document.querySelector('.container').scrollIntoView({
        behavior: "smooth", // Smooth scrolling animation
        block: "end",       // Align the last element to the bottom
        inline: "nearest"
    });
    $.ajax({
        url: "/managerpanal/dashboard/shift/current/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            if(t.status !== 'No Get'){
                drawShiftDashboard(t);
            }else{
                setTimeout(() => {
                    swal("Shift Warning", "There is no shift till now.", {
                        icon: "warning",
                        buttons: false,
                        timer: 3000
                    });
                }, 2000);
            }
        },
    });
}

function drawShiftDashboard(res) {
    document.getElementById('shifts_placeholder').classList.remove('d-none');
    document.getElementById('shifts').classList.add('d-none');
    setTimeout(() => {
        document.getElementById('shift_num').innerHTML = res.shift.shift_num;
        document.getElementById('start_date').innerHTML = res.shift.start_date;
        document.getElementById('start_time').innerHTML = res.shift.start_time;
        document.getElementById('end_date').innerHTML = res.shift.end_date;
        document.getElementById('end_time').innerHTML = res.shift.end_time;
        document.getElementById('total_tips').setAttribute('data-target', res.shift.total_tips);
        document.getElementById('total_amount').setAttribute('data-target', res.shift.total_amount);
        document.getElementById('supervisor_name').innerHTML = res.shift.supervisor_name;
        document.getElementById('supervisor_type').innerHTML = res.shift.supervisor_type;
        document.getElementById('total_transactions').setAttribute('data-target', res.shift.total_transactions);
        document.getElementById('total_cash').setAttribute('data-target', res.transactions.cash);
        document.getElementById('total_bank').setAttribute('data-target', res.transactions.bank);
        document.getElementById('total_fleet').setAttribute('data-target', res.transactions.fleet);
        if (res.shift.status == 'closed') {
            document.getElementById('status').innerHTML = `<i class="fas fa-lock me-2"></i>CLOSED`;
        } else {
            document.getElementById('status').innerHTML = `<i class="fas fa-lock-open me-2"></i>OPENED`;
        }
    
        var pumps_container = document.getElementById('pumps_container');
        pumps_container.innerHTML = '';
    
        res.transactions.pumps.forEach((pump) => {
            var products_row = ``;
            pump.products.forEach((product) => {
                products_row += `
                <div class="col-12 col-md-12 col-lg-4">
                    <div class="row row-card-no-pd bg-blue-dark p-4">
                        <div class="col-12 col-md-12">
                            <div class="row mb-2 pb-2" style="border-bottom: 1px solid #ffffff;">
                                <div class="col-12 col-md-1 col-lg-2 d-flex justify-content-lg-start justify-content-md-center align-items-center">
                                    <i class="fas fa-droplet text-white"></i>
                                </div>
                                <div class="col-12 col-md-11 col-lg-10 d-flex justify-content-lg-start justify-content-md-start align-items-center">
                                    <h4 class="m-0 text-white">${product.name}</h4>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-12 col-md-12 d-flex justify-content-start align-items-start">
                                    <h1 class="card-title text-white m-0" style="font-size: 16px;">Volume</h1>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-12 col-md-12 col-lg-8 d-flex justify-content-center justify-content-md-center justify-content-lg-end align-items-center">
                                    <h1 class="card-title text-white m-0 count-up-float" style="font-size: 24px;" data-target="${product.volume}">0</h1>
                                </div>
                                <div class="col-12 col-md-12 col-lg-4 d-flex justify-content-end align-items-end">
                                    <h1 class="card-title text-white m-0" style="font-size: 16px;">Liters</h1>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-12 col-md-12 d-flex justify-content-start align-items-start">
                                    <h1 class="card-title text-white m-0" style="font-size: 16px;">Amount</h1>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-12 col-md-12 col-lg-8 d-flex justify-content-center justify-content-md-center justify-content-lg-end align-items-center">
                                    <h1 class="card-title text-white m-0 count-up-float" style="font-size: 24px;" data-target="${product.amount}">0</h1>
                                </div>
                                <div class="col-12 col-md-12 col-lg-4 d-flex justify-content-end align-items-end">
                                    <h1 class="card-title text-white m-0" style="font-size: 16px;">EGP</h1>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;
            });
            pumps_container.innerHTML += `
            <div class="col-12 col-md-12">
                <div class="row row-card-no-pd scroll-animate hidden p-4">
                    <div class="col-12 col-md-12">
                        <div class="row mb-3">
                            <div class="col-12 col-md-12 d-flex justify-content-lg-start justify-content-md-center align-items-center">
                                <h4 class="fw-bold" style="color: #2a2f5b;">PUMP #${pump.pump}</h4>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-12 col-md-12 col-lg-4" style="border-right: 3px solid #ffffff;">
                                <div class="row mb-4">
                                    <div class="col-sm-6 col-md-12">
                                        <div class="card card-stats bg-red-light card-box-shadow card-round">
                                            <div class="card-body">
                                                <div class="row">
                                                    <div class="col-12">
                                                        <span class="card-title text-white"
                                                            style="font-size: 16px;">TIPS</span>
                                                    </div>
                                                </div>
                                                <div class="row">
                                                    <div class="col-12 col-md-12 col-lg-8 d-flex justify-content-center justify-content-lg-end align-items-end">
                                                        <h1 class="card-title text-white m-0 count-up-float"
                                                            style="font-size: 24px;" data-target="${pump.tips}">0</h1>
                                                    </div>
                                                    <div class="col-12 col-md-12 col-lg-4 d-flex justify-content-end align-items-end">
                                                        <h1 class="card-title text-white m-0" style="font-size: 16px;">EGP
                                                        </h1>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="row mb-4">
                                    <div class="col-sm-6 col-md-12">
                                        <div class="card card-stats bg-green-dark card-box-shadow card-round">
                                            <div class="card-body">
                                                <div class="row">
                                                    <div class="col-12">
                                                        <span class="card-title text-white"
                                                            style="font-size: 16px;">AMOUNT</span>
                                                    </div>
                                                </div>
                                                <div class="row">
                                                    <div class="col-12 col-md-12 col-lg-8 d-flex justify-content-center justify-content-lg-end align-items-end">
                                                        <h1 class="card-title text-white m-0 count-up-float"
                                                            style="font-size: 24px;" data-target="${pump.amount}">0</h1>
                                                    </div>
                                                    <div class="col-12 col-md-12 col-lg-4 d-flex justify-content-end align-items-end">
                                                        <h1 class="card-title text-white m-0" style="font-size: 16px;">EGP
                                                        </h1>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            ${products_row}
                        </div>
                    </div>
                </div>
            </div>`;
        });
        document.getElementById('shifts_placeholder').classList.add('d-none');
        document.getElementById('shifts').classList.remove('d-none');
        animateTotals();
        animateScroll();
    }, 1000);
}


function getShiftByNumber(route) {
    var shift_num = document.getElementById('shift_num').innerHTML;
    console.log(route);
    $.ajax({
        url: "/managerpanal/dashboard/shift/by/number/api/",
        method: "GET",
        dataType: "json",
        data: {
            'shift_num': shift_num,
            'route': route,
        },
        success: function (t) {
            console.log(t);
            if(t.status !== 'No Get'){
                drawShiftDashboard(t);
            }else{
                if(route == 'prev'){
                    swal("Shift Warning", "The first shift is already displayed.", {
                        icon: "warning",
                        buttons: false,
                        timer: 3000
                    });
                }
                if(route == 'next'){
                    swal("Shift Warning", "The last shift is already displayed.", {
                        icon: "warning",
                        buttons: false,
                        timer: 3000
                    });
                }
            }
        },
    });
}


document.getElementById('previous_shift').addEventListener('click', ()=>{
    getShiftByNumber('prev');
});
document.getElementById('next_shift').addEventListener('click', ()=>{
    getShiftByNumber('next');
});

$(function () {
    getCurrentShift();
    // setTimeout(() => {
    //     document.getElementById('shifts_placeholder').classList.add('d-none');
    //     document.getElementById('shifts').classList.remove('d-none');

    //     gsap.registerPlugin(ScrollTrigger);

    //     // Select your scrollable container
    //     const container = document.querySelector('.scrollable-container');

    //     // Select all elements with the "scroll-animate" class inside the container
    //     const scrollElements = container.querySelectorAll('.scroll-animate');

    //     // Loop through each element and create a ScrollTrigger animation
    //     scrollElements.forEach((element, index) => {
    //         gsap.fromTo(
    //             element,
    //             { opacity: 0, y: 50 }, // Initial state
    //             {
    //                 opacity: 1,
    //                 y: 0,
    //                 duration: 1,
    //                 ease: "power2.out",
    //                 scrollTrigger: {
    //                     trigger: element,
    //                     scroller: container, // Specify the scrollable container
    //                     start: "top 95%", // Animation starts when top of element is 80% of container viewport
    //                     end: "top 50%", // Animation ends when top of element is 50% of container viewport
    //                     toggleActions: "play none none reverse", // Play animation on enter, reverse on leave
    //                     markers: false, // Set to true for debugging
    //                     id: `scroll-item-${index}` // Unique ID for debugging
    //                 }
    //             }
    //         );
    //     });
    // }, 4000);
});
