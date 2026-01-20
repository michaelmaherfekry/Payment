
document.getElementById('viewBalance').addEventListener('click', () => {
    // var user_id = document.getElementById('user_id');
    $.ajax({
        url: "/fleetpanal/balance/api/",
        method: "GET",
        dataType: "json",
        data: {
            // 'fleet_owner_id': user_id.value,
        },
        success: function (t) {
            console.log(t);
            var opts = {
                angle: 0.5, // The span of the gauge arc
                lineWidth: 0.1, // The line thickness
                radiusScale: 1, // Relative radius
                // pointer: {
                //     length: 0.6, // // Relative to gauge radius
                //     strokeWidth: 0.035, // The thickness
                //     color: '#00ff00' // Fill color
                // },
                limitMax: false,     // If false, max value increases automatically if value > maxValue
                limitMin: false,     // If true, the min value of the gauge will be fixed
                colorStart: '#176e38',   // Colors
                colorStop: '#176e38',    // just experiment with them
                strokeColor: '#176e3838',  // to see which ones work best for you
                generateGradient: true,
                highDpiSupport: true,     // High resolution support
        
            };
            var target = document.getElementById('balance'); // your canvas element
            var gauge = new Donut(target).setOptions(opts); // create sexy gauge!
            gauge.maxValue = t.balance; // set max gauge value
            gauge.setMinValue(0);  // Prefer setter over gauge.minValue = 0
            gauge.animationSpeed = 32; // set animation speed (32 is default value)
            gauge.set(t.current); // set actual value
            document.getElementById('current_balance_tag').innerHTML = t.balance > 0 ? `${(((t.current.toFixed(2))*100)/t.balance.toFixed(2)).toFixed(2)}%` : '0%';
            document.getElementById('total_balance').innerHTML = t.balance.toFixed(2);
            document.getElementById('current_balance').innerHTML = t.current.toFixed(2);
            // console.log('abdullah');
            $('#balaceModal').modal('show');
        },
    });
});
