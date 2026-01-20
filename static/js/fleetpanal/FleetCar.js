let pond;

// function downloadExcelTemplate(columns, sheet_name, predefinedValues) {
//     // Sample data
//     const data = [
//         columns
//     ];

//     // Create a workbook and worksheet
//     const wb = XLSX.utils.book_new();
//     const ws = XLSX.utils.aoa_to_sheet(data);

//     // Add the worksheet to the workbook
//     XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

//     // Generate a binary string and trigger download
//     const wbout = XLSX.write(wb, { bookType: "xlsx", type: "binary" });

//     // Convert binary string to a Blob
//     function s2ab(s) {
//         const buf = new ArrayBuffer(s.length);
//         const view = new Uint8Array(buf);
//         for (let i = 0; i < s.length; i++) view[i] = s.charCodeAt(i) & 0xFF;
//         return buf;
//     }

//     const blob = new Blob([s2ab(wbout)], { type: "application/octet-stream" });
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `${sheet_name}.xlsx`; // Set the desired file name
//     a.click();
//     window.URL.revokeObjectURL(url); // Clean up
// }

async function downloadExcelTemplate(columns, sheet_name, predefinedValues) {
    // Create workbook and worksheets
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(sheet_name || "Sheet1");
    const hiddenSheet = workbook.addWorksheet("DropdownValues", { state: "hidden" });

    // Add headers to main sheet
    sheet.addRow(columns);
    console.log('Added headers:', columns);

    // Add dropdown values to hidden sheet as columns
    const validationRanges = {};
    let hiddenColumnIndex = 1; // Start at column A
    if (predefinedValues) {
        Object.keys(predefinedValues).forEach(colIndex => {
            const values = predefinedValues[colIndex];
            if (Array.isArray(values) && values.length > 0) {
                const colLetter = String.fromCharCode(65 + parseInt(colIndex));
                const hiddenColLetter = String.fromCharCode(64 + hiddenColumnIndex);
                // Write values as a column in hidden sheet
                values.forEach((value, index) => {
                    hiddenSheet.getCell(`${hiddenColLetter}${index + 1}`).value = value;
                });
                validationRanges[colIndex] = {
                    range: `${colLetter}2:${colLetter}1000`,
                    ref: `DropdownValues!$${hiddenColLetter}$1:$${hiddenColLetter}$${values.length}`
                };
                console.log(`Added ${values.length} values to hidden sheet column ${hiddenColLetter} for main sheet column ${colLetter}`);
                hiddenColumnIndex++;
            }
        });

        // Apply data validation for dropdowns
        Object.keys(validationRanges).forEach(colIndex => {
            const { range, ref } = validationRanges[colIndex];
            const [startCell, endCell] = range.split(":");
            const startRow = 2;
            const endRow = 1000;
            const colLetter = startCell[0];

            for (let row = startRow; row <= endRow; row++) {
                const cell = sheet.getCell(`${colLetter}${row}`);
                cell.dataValidation = {
                    type: "list",
                    allowBlank: false,
                    formulae: [ref],
                    showErrorMessage: true,
                    errorStyle: "error",
                    errorTitle: "Invalid Input",
                    error: "Please select a value from the dropdown"
                };
            }
            console.log(`Applied validation for ${range}: ${ref}`);
        });
    }

    // Generate and download file
    try {
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: "application/octet-stream" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${sheet_name || "template"}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
        console.log("File download triggered successfully");
    } catch (error) {
        console.error("Error generating Excel file:", error);
        throw error;
    }
}

document.getElementById('download_template_btn').addEventListener('click', () => {
    console.log('download_template_btn');
    // downloadExcelTemplate(
    //     [
    //         'car_type',
    //         'car_plate_number',
    //         'car_nfc_tag'
    //     ],
    //     'car_template'
    // );
    // Define columns and predefined values
    const columns = [
        'car_type',
        'car_plate_number',
        'car_nfc_tag'
    ];
    const predefinedValues = {
        0: ["private", "taxi", "truck"]
    };

    // Call the function
    downloadExcelTemplate(columns, "car_template", predefinedValues);
});

document.addEventListener('DOMContentLoaded', () => {
    // Get a reference to the file input element
    const inputElement = document.querySelector('.my-pond');
    FilePond.registerPlugin(
        FilePondPluginFileEncode,
        FilePondPluginFileValidateSize,
    );

    // Create a FilePond instance
    pond = FilePond.create(inputElement, {
        acceptedFileTypes: ['.xls', '.xlsx'],
        // allowMultiple: true,
        instantUpload: false,
        maxFileSize: '5MB', // Set the maximum file size to 5 MB
        onaddfile: (error, fileItem) => {
            if (error) {
                console.log('FilePond error:', error);
                $.notify({
                    icon: 'fas fa-file-circle-plus',
                    title: 'Validation Error',
                    message: 'Please upload a valid excel file.',
                }, {
                    type: 'danger',
                    placement: {
                        from: "top",
                        align: "right"
                    },
                    time: 1000,
                });
            } else {
                console.log('File added:', fileItem.file);
                const file = fileItem.file;
                var reader = new FileReader();
                reader.onload = function (event) {
                    // var data = new Uint8Array(event.target.result);
                    // var workbook = XLSX.read(data, {type: 'array'});
                    // var firstSheetName = workbook.SheetNames[0];
                    // var worksheet = workbook.Sheets[firstSheetName];
                    // var html = XLSX.utils.sheet_to_html(worksheet);
                    // document.getElementById('excelViewer').innerHTML = html;
                    var data = new Uint8Array(event.target.result);
                    var workbook = XLSX.read(data, { type: 'array' });
                    var firstSheetName = workbook.SheetNames[0];
                    var worksheet = workbook.Sheets[firstSheetName];

                    // Generate HTML with custom class and direction
                    var html = XLSX.utils.sheet_to_html(worksheet, { id: "excelTable" });
                    html = html.replace('<table', '<table class="excel-table"'); // Add custom class and set direction

                    document.getElementById('excelViewer').innerHTML = html;
                };
                reader.readAsArrayBuffer(file);
            }
        },
        onremovefile: (error, fileItem) => {
            if (error) {
                console.log('FilePond error:', error);
                $.notify({
                    icon: 'fas fa-file-circle-plus',
                    title: 'Validation Error',
                    message: 'Sorry, Can not delete the excel file.',
                }, {
                    type: 'danger',
                    placement: {
                        from: "top",
                        align: "right"
                    },
                    time: 1000,
                });
            } else {
                console.log('File removed:', fileItem.file);
                // Clear the XML viewer when a file is removed
                document.getElementById('excelViewer').innerHTML = `<div class="row preview">
                    <div class="col-12 d-flex justify-content-center align-items-center flex-column">
                        <h3 class="text-white">Excel File Preview</h3>
                        <button class="btn btn-white py-1" id="download_template_btn">Template <i class="fas fa-download ms-2"></i></button>
                    </div>
                </div>`;
                document.getElementById('download_template_btn').addEventListener('click', () => {
                    console.log('download_template_btn');
                    // Define columns and predefined values
                    const columns = [
                        'car_type',
                        'car_plate_number',
                        'car_nfc_tag'
                    ];
                    const predefinedValues = {
                        0: ["private", "taxi", "truck"]
                    };
                    // Call the function
                    downloadExcelTemplate(columns, "car_template", predefinedValues);
                });
            }
        }
    });
});


function ResetCar() {
    document.getElementById('excelViewer').innerHTML = `<div class="row preview">
        <div class="col-12 d-flex justify-content-center align-items-center flex-column">
            <h3 class="text-white">Excel File Preview</h3>
            <button class="btn btn-white py-1" id="download_template_btn">Template <i class="fas fa-download ms-2"></i></button>
        </div>
    </div>`;
    pond.removeFiles();
    document.getElementById('download_template_btn').addEventListener('click', () => {
        console.log('download_template_btn');
        // Define columns and predefined values
        const columns = [
            'car_type',
            'car_plate_number',
            'car_nfc_tag'
        ];
        const predefinedValues = {
            0: ["private", "taxi", "truck"]
        };
        // Call the function
        downloadExcelTemplate(columns, "car_template", predefinedValues);
    });
}


document.getElementById('submitCarFile').addEventListener('click', () => {
    var files = pond.getFiles();
    var file_flag = true;
    if (files.length <= 0) {
        $.notify({
            icon: 'fas fa-file-circle-plus',
            title: 'Validation Error',
            message: 'Please upload a valid cars file.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        file_flag = false;
    }

    if (file_flag) {
        // Create FormData object
        const formData = new FormData();
        // Append files to FormData
        files.forEach((file, index) => {
            console.log(file.file);
            formData.append(`filepond`, file.file);
        });

        $.ajax({
            url: '/fleetpanal/car/add/file/api/',
            type: 'POST',
            dataType: 'json', // Set the content type if sending JSON data
            data: formData, // Convert data to JSON string if sending JSON
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (response) {
                // Handle the successful response
                console.log(response);
                if (response.status == 'new_exists') {
                    var spans = ``;
                    if (response.plate_numbers) {
                        response.plate_numbers.forEach((code) => {
                            console.log(code);
                            spans += `<span class="m-1 col">${code}</span>`; // Adding each code inside a span with margin
                        });
                    } else {
                        spans = "No Exists plate numbers.";
                    }
                    swal("Thank you", "The car excel sheet's new data has been submitted successfully.", {
                        icon: "success",
                        buttons: {
                            confirm: {
                                text: "View exist plate numbers!",
                                className: "btn btn-success-dark",
                            },
                            cancel: {
                                visible: true,
                                className: "btn btn-danger",
                            },
                        },
                    }).then((exists) => {
                        if (exists) {
                            swal({
                                title: "Existing Plate Numbers!",
                                content: {
                                    element: "div",
                                    attributes: {
                                        innerHTML: spans,
                                        className: "row" // Insert the concatenated HTML string
                                    },
                                },
                                icon: "error",
                                buttons: {
                                    confirm: {
                                        className: "btn btn-danger",
                                    },
                                },
                            });
                        } else {
                            swal.close();
                        }
                    });
                    ResetCar();
                    document.getElementById("reset").click();
                    getAllCars();
                }
                if (response.status == 'exists') {
                    swal("Sorry!", "The car excel sheet's all data already exists.", {
                        icon: "error",
                        buttons: false,
                        timer: 3000
                    });
                    ResetCar();
                }
                if (response.status == 'added') {
                    swal("Thank you", "The car excel sheet has submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 3000
                    });
                    ResetCar();
                    document.getElementById('reset').click();
                    getAllCars();
                }
                if (response.status == 'invalid_excel') {
                    swal("Sorry!", "The fusion car sheet you have submitted was invalid.", {
                        icon: "error",
                        buttons: false,
                        timer: 3000
                    });
                    ResetCar();
                }
                if (response.status == 'No_Post_Files') {
                    swal("Sorry!", "You can not sent a request without attaching an excel file.", {
                        icon: "error",
                        buttons: false,
                        timer: 3000
                    });
                    ResetCar();
                }
                if (response.status == 'No_Post_Request') {
                    swal("Sorry!", "You have to send a request.", {
                        icon: "error",
                        buttons: false,
                        timer: 3000
                    });
                    ResetCar();
                }
            }
        });
    }
});



document.getElementById('submitCar').addEventListener('click', () => {
    var car_type = document.getElementById('car_type');
    var plate_number = document.getElementById('plate_number');
    var nfc_tag = document.getElementById('nfc_tag');
    var flag = true;

    if (car_type.value == '') {
        let parentFormGroup = $('#car_type').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $('#car_type').selectpicker('setStyle', 'btn-white border-gray', 'remove');
        $('#car_type').selectpicker('setStyle', 'btn-danger', 'add');
        $.notify({
            icon: 'fas fa-truck-moving',
            title: 'Validation Error',
            message: 'Please enter a valid car type.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        var carTypePattern = /^[A-Za-z]+(\s[A-Za-z]+)?$/; // Matches exactly two words with a space between
        // Test the input value against the pattern
        if (!carTypePattern.test(car_type.value)) {
            let parentFormGroup = $('#car_type').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-truck-moving',
                title: 'Validation Error',
                message: 'Car type must contain only 2 characters long.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            let parentFormGroup = $('#car_type').closest('.form-group');
            parentFormGroup.removeClass('has-error');
            $('#car_type').selectpicker('setStyle', 'btn-danger', 'remove');
            $('#car_type').selectpicker('setStyle', 'btn-white border-gray', 'add');
        }
    }
    if (plate_number.value == '') {
        let parentFormGroup = $('#plate_number').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-ruler-horizontal',
            title: 'Validation Error',
            message: 'Please enter a valid car plate number.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        var plateNumberPattern = /^[\u0621-\u064A]{3,}\s\d{3,}$/; // Matches 3 Arabic letters followed by a space and 4 digits
        // Test the input value against the pattern
        if (!plateNumberPattern.test(plate_number.value)) {
            let parentFormGroup = $('#plate_number').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-ruler-horizontal',
                title: 'Validation Error',
                message: 'Car plate number must contain only 3 Arabic letters followed by a space and 4 digits.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            let parentFormGroup = $('#plate_number').closest('.form-group');
            parentFormGroup.removeClass('has-error');
        }
    }
    if (nfc_tag.value == '') {
        let parentFormGroup = $('#nfc_tag').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-qrcode',
            title: 'Validation Error',
            message: 'Please enter a valid car NFC tag.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        var nfcTagPattern = /^[A-Z0-9]{14}$/; // Matches exactly 14 characters containing uppercase letters and digits
        // Test the input value against the pattern
        if (!nfcTagPattern.test(nfc_tag.value)) {
            let parentFormGroup = $('#nfc_tag').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-qrcode',
                title: 'Validation Error',
                message: 'Car NFC tag must contain only 14 characters.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            let parentFormGroup = $('#nfc_tag').closest('.form-group');
            parentFormGroup.removeClass('has-error');
        }
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append files to FormData
        formData.append(`car_type`, car_type.value);
        formData.append(`plate_number`, plate_number.value);
        formData.append(`nfc_tag`, nfc_tag.value);

        $.ajax({
            url: '/fleetpanal/car/add/api/',
            type: 'POST',
            dataType: 'json', // Set the content type if sending JSON data
            data: formData, // Convert data to JSON string if sending JSON
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'exists') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Error',
                    //     message: 'Product number already exists.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Submittion Error!", "car already exists.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'No Post') {
                    // $.notify({
                    //     icon: 'fas fa-gears',
                    //     title: 'Technical Error',
                    //     message: 'You have to contact with your administrator.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Technical Error!", "You have to contact with your administrator.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'added') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Successfully',
                    //     message: 'The product has been submitted successfully.',
                    // }, {
                    //     type: 'success',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Thank you", "The car has been submitted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetCar').click();
                    getAllCars();
                    document.getElementById("reset").click();
                }

            },
        });
    }
});

// function submitProduct(){
//     product_num = document.getElementById('product_num');
//     product_name = document.getElementById('product_name');
//     product_price = document.getElementById('product_price');
//     if(product_num.value == ''){
//         product_num.classList.add('bg-danger', 'text-white');
//     }else if(product_name.value == ''){
//         product_name.classList.add('bg-danger', 'text-white');
//     }else if(product_price.value == ''){
//         product_price.classList.add('bg-danger', 'text-white');
//     }else{
//         document.getElementById('miniloader').classList.remove('d-none');
//         $.ajax({
//             url: "/adminpanal/product/add/api/",
//             method: "GET",
//             dataType: "json",
//             data: {
//                 'product_num': product_num.value,
//                 'product_name': product_name.value,
//                 'product_price': product_price.value,
//             },
//             success: function (t) {
//                 console.log(t);
//                 if(t.status == 'exists'){
//                     document.getElementById('error_msg').innerHTML = 'Product Already Exists!';
//                     document.getElementById('error_msg').classList.add('text-danger');
//                     document.getElementById('error_msg').classList.remove('d-none');
//                     document.getElementById('miniloader').classList.add('d-none');
//                     setTimeout(()=>{
//                         document.getElementById('error_msg').innerHTML = '';
//                         document.getElementById('error_msg').classList.remove('text-danger');
//                         document.getElementById('error_msg').classList.add('d-none');
//                     },3000);
//                 }


//                 if(t.status == 'No Get'){
//                     document.getElementById('error_msg').innerHTML = 'Technical Error!';
//                     document.getElementById('error_msg').classList.add('text-danger');
//                     document.getElementById('error_msg').classList.remove('d-none');

//                     setTimeout(()=>{
//                         document.getElementById('error_msg').innerHTML = '';
//                         document.getElementById('error_msg').classList.remove('text-danger');
//                         document.getElementById('error_msg').classList.add('d-none');
//                     },3000);
//                 }


//                 if(t.status == 'added'){
//                     document.getElementById('error_msg').innerHTML = 'Product is added successfully.';
//                     document.getElementById('error_msg').classList.add('text-success');
//                     document.getElementById('error_msg').classList.remove('d-none');

//                     product_num.classList.remove('bg-danger', 'text-white');
//                     product_name.classList.remove('bg-danger', 'text-white');
//                     product_price.classList.remove('bg-danger', 'text-white');
//                     product_num.value = '';
//                     product_name.value = '';
//                     product_price.value = '';

//                     var e = $("#productTbl");
//                     e.bootstrapTable("showLoading");
//                     e.bootstrapTable("append",{
//                         'id':t.id,
//                         'number':t.number,
//                         'name':t.name,
//                         'price':t.price,
//                         'timestamp':t.timestamp,
//                         'actions': `<button class="btn btn-dark w-100" onclick="deleteProduct('${t.id}')">Delete</button>`,
//                     });
//                     e.bootstrapTable("refresh");
//                     e.bootstrapTable("hideLoading");
//                     document.getElementById('miniloader').classList.add('d-none');
//                     document.getElementById('products_num').innerHTML = parseInt(document.getElementById('products_num').innerHTML) + 1;

//                     setTimeout(()=>{
//                         document.getElementById('error_msg').innerHTML = '';
//                         document.getElementById('error_msg').classList.remove('text-danger');
//                         document.getElementById('error_msg').classList.add('d-none');
//                     },3000);
//                 }

//             },
//         });
//     }
// }

document.getElementById('resetCar').addEventListener('click', () => {
    document.getElementById('nfc_tag').value = '';
    document.getElementById('plate_number').value = '';
    $('#car_type').selectpicker('val', '');
    $('#car_type').selectpicker('refresh');
    // Loop over each element and remove the 'has-error' class if it exists
    document.querySelectorAll('.form-group').forEach((formGroup) => {
        if (formGroup.classList.contains('has-error')) {
            formGroup.classList.remove('has-error');
        }
    });
    $('#car_type').selectpicker('setStyle', 'btn-danger', 'remove');
    $('#car_type').selectpicker('setStyle', 'btn-white border-gray', 'add');
});

//define column header menu as column visibility toggle
var headerMenu = function () {
    var menu = [];
    var columns = this.getColumns();

    for (let column of columns) {

        //create checkbox element using font awesome icons
        let icon = document.createElement("i");
        icon.classList.add("fas");
        icon.classList.add(column.isVisible() ? "fa-check-square" : "fa-square");

        //build label
        let label = document.createElement("span");
        let title = document.createElement("span");

        title.textContent = " " + column.getDefinition().title;

        label.appendChild(icon);
        label.appendChild(title);

        //create menu item
        menu.push({
            label: label,
            action: function (e) {
                //prevent menu closing
                e.stopPropagation();

                //toggle current column visibility
                column.toggle();

                //change menu item icon
                if (column.isVisible()) {
                    icon.classList.remove("fa-square");
                    icon.classList.add("fa-check-square");
                } else {
                    icon.classList.remove("fa-check-square");
                    icon.classList.add("fa-square");
                }
            }
        });
    }

    return menu;
};

//Define variables for input elements
var fieldSEl = document.getElementById("sort_field");
var dirEl = document.getElementById("sort_direction");

// //Define variables for input elements
// var fieldEl = document.getElementById("filter_field");
// var typeEl = document.getElementById("filter_type");
// var valueEl = document.getElementById("filter_value");


// //Trigger setFilter function with correct parameters
// function updateFilter() {
//     var filterVal = fieldEl.options[fieldEl.selectedIndex].value;
//     var typeVal = typeEl.options[typeEl.selectedIndex].value;

//     var filter = filterVal;

//     if (filterVal) {
//         table.setFilter(filter, typeVal, valueEl.value);
//     }
// }

// //Update filters on value change
// document.getElementById("filter_field").addEventListener("change", updateFilter);
// document.getElementById("filter_type").addEventListener("change", updateFilter);
// document.getElementById("filter_value").addEventListener("keyup", updateFilter);

// //Clear filters on "Clear Filters" button click
// document.getElementById("filter_clear").addEventListener("click", function () {
//     fieldEl.value = "";
//     typeEl.value = "";
//     valueEl.value = "";

//     table.clearFilter();
// });


// Define variables for input elements
var fieldEl = document.getElementById("filter_field");
var typeEl = document.getElementById("filter_type");
var valueEl = document.getElementById("filter_value");
var filtersContainer = document.getElementById("filters_container");

// Array to store applied filters
var filters = [];

// Apply all filters to the table
function applyFilters() {
    table.clearFilter(); // Clear existing filters
    filters.forEach(filter => {
        table.setFilter(filter.field, filter.type, filter.value);
    });
}

// Add a new filter and display it
function addFilter() {
    var filterVal = fieldEl.value;
    var typeVal = typeEl.value;
    var valueVal = valueEl.value;

    if (filterVal && typeVal && valueVal) {
        // Add new filter to the filters array
        filters.push({ field: filterVal, type: typeVal, value: valueVal });

        // Display the applied filter
        var filterDiv = document.createElement("div");
        filterDiv.className = "alert alert-success-dark d-flex justify-content-between align-items-center mb-2";
        filterDiv.innerHTML = `
            <span><strong>${filterVal}</strong> ${typeVal} <strong>${valueVal}</strong></span>
            <button class="btn btn-sm btn-danger remove-filter">Remove</button>
        `;
        filtersContainer.appendChild(filterDiv);

        // Attach remove filter functionality
        filterDiv.querySelector(".remove-filter").addEventListener("click", function () {
            // Remove the filter from the array
            filters = filters.filter(f => !(f.field === filterVal && f.type === typeVal && f.value === valueVal));
            // Remove the filter from the DOM
            filterDiv.remove();
            // Reapply remaining filters
            applyFilters();
        });

        // Apply filters to the table
        applyFilters();

        // Clear input fields
        fieldEl.value = "";
        typeEl.value = "";
        valueEl.value = "";
    } else {
        $.notify({
            icon: 'fas fa-filter',
            title: 'Filteration Error!',
            message: 'Please fill all filter fields before adding a filter.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
    }
}

// Clear all filters
document.getElementById("filter_clear").addEventListener("click", function () {
    filters = [];
    filtersContainer.innerHTML = "";
    table.clearFilter();
});

// Add event listener for "Add Filter" button
document.getElementById("filter_add").addEventListener("click", addFilter);



// Define column configurations with headerMenu
function defaultColumns() {
    return [
        { title: "ID", field: "id", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
        { title: "NFC Tag", field: "nfc_tag", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Car Plate Number", field: "plate_number", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        { title: "Car Type", field: "car_type", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
        {
            title: "Created At", field: "timestamp", hozAlign: "start", sorter: "datetime", sorterParams: {
                format: "yyyy-MM-dd HH:mm:ss",
                alignEmptyValues: "top",
            }, headerMenu: headerMenu
        }
    ];
}

// Initial Table Configuration Function
function createTable() {
    const domain = new URL(window.location.href);
    const port = domain.port ? `:${domain.port}` : ''; // Add port only if it exists
    const ajaxURL = `${domain.protocol}//${domain.hostname}${port}/fleetpanal/car/view/api/`;
    return new Tabulator("#cars_table", {
        layout: "fitColumns",          // Fit columns to the table width
        responsiveLayout: "hide",       // Hide columns that don’t fit
        height: window.innerHeight / 2,
        printAsHtml: true,
        printStyled: true,
        textDirection: "ltr",
        printHeader: `
        <div class="row mt-4 mb-4">
            <div class="col-12 d-flex justify-content-center align-items-center">
                <h1>Cars Table</h1>
            </div>
        </div>
        <hr>
        `,
        printFooter: `
        <div class="row mt-4">
            <div class="col-12 d-flex justify-content-center align-items-center">
                <img src='/static/img/gts-logo.png' alt='gts-logo' style="width: 50%;height: 100%;" />
            </div>
        </div>
        `,
        ajaxURL: ajaxURL,
        ajaxParams: { page: 1, size: 10 },
        progressiveLoad: "scroll",
        placeholder: "No Cars Data",
        selectableRows: true,
        paginationSize: 10,
        columnDefaults: {
            tooltip: true,
        },
        langs: {
            "ar-eg": {
                "columns": {
                    "id": "مسلسل",
                    "nfc_tag": "رقم التعريف",
                    "plate_number": "رقم اللوحة",
                    "car_type": "نوع السيارة",
                    "timestamp": "التاريخ",
                },
            }
        },
        columns: defaultColumns(),
        initialSort: [{ column: "timestamp", dir: "desc" }], // Sort by newest first
    });
}

var table = createTable();

// Attach the scroll event
table.on("scrollVertical", function (top) {
    // console.log("Table scrolled to position:", top);
    // Reapply sorting
    table.setSort([{ column: "timestamp", dir: "desc" }]);
});

window.addEventListener('resize', function () {
    table.redraw(true); //trigger full rerender including all data and rows
});

// var table = new Tabulator("#users_table", {
//     layout: "fitColumns",          // Fit columns to the table width
//     responsiveLayout: "hide",       // Hide columns that don’t fit
//     height: window.innerHeight / 2,
//     printAsHtml: true,
//     printStyled: true,
//     // autoColumns:true,
//     // printRowRange: "all",
//     // textDirection: "rtl",
//     printHeader: `
//     <div class="row mt-4 mb-4">
//         <div class="col-12 d-flex justify-content-center align-items-center">
//             <h1>Products Table</h1>
//         </div>
//     </div>
//     <hr>
//     `,
//     printFooter: `
//     <div class="row mt-4">
//         <div class="col-12 d-flex justify-content-center align-items-center">
//             <img src='/static/img/gts-logo.png' alt='gts-logo' style="width: 50%;height: 100%;" />
//         </div>
//     </div>
//     `,
//     // clipboard: true,
//     // clipboardPasteAction: "replace",
//     // resizableRows: true,
//     // resizableRowGuide: true,
//     // resizableColumnGuide: true,
//     // movableColumns: true,
//     ajaxURL: "http://127.0.0.1:8000/adminpanal/product/view/api/",
//     ajaxParams: { page: 1, size: 10 },  // Start with page 1 and size 3
//     progressiveLoad: "scroll",      // Enable progressive loading with scroll
//     placeholder: "No Product Data",
//     selectableRows: true, //make rows selectable
//     // addRowPos: "top",
//     // history: true,
//     paginationSize: 10,
//     columnDefaults: {
//         tooltip: true,
//     },
//     langs: {
//         "ar-eg": { //French language definition
//             "columns": {
//                 "id": "مسلسل",
//                 "number": "الرقم",
//                 "name": "الاسم",
//                 "price": "السعر",
//                 "timestamp": "تاريخ الانشاء",
//             },
//         }
//     },
//     columns: [
//         { title: "ID", field: "id", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
//         { title: "Number", field: "number", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
//         { title: "Name", field: "name", hozAlign: "start", sorter: "string", headerMenu: headerMenu },
//         { title: "Price", field: "price", hozAlign: "start", sorter: "number", headerMenu: headerMenu },
//         { title: "Timestamp", field: "timestamp", hozAlign: "start", sorter: "datetime", headerMenu: headerMenu },
//     ],
// });

//Trigger sort when "Trigger Sort" button is clicked
document.getElementById("sort_trigger").addEventListener("click", function () {
    table.setSort(fieldSEl.options[fieldSEl.selectedIndex].value, dirEl.options[dirEl.selectedIndex].value);
});

document.getElementById("sort_reset").addEventListener("click", function () {
    table.setSort("id", "asc");
});

table.on("rowSelectionChanged", function (data, rows) {
    document.getElementById("select_stats").innerHTML = data.length;
});

//select row on "select all" button click
document.getElementById("select_all").addEventListener("click", function () {
    table.selectRow();
});

//deselect row on "deselect all" button click
document.getElementById("deselect_all").addEventListener("click", function () {
    table.deselectRow();
});

//Delete row on "Delete Row" button click
document.getElementById("del_row").addEventListener("click", function () {
    var rowid = document.getElementById('row_delete');
    if (rowid.value == '') {
        $.notify({
            icon: 'fas fa-trash',
            title: 'Validation Error',
            message: 'Please enter a valid row number.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
    } else {
        table.deleteRow(parseInt(rowid.value));
        rowid.value = '';
    }
});

//Clear table on "Empty the table" button click
document.getElementById("clear").addEventListener("click", function () {
    table.clearData()
});

//Reset table contents on "Reset the table" button click
document.getElementById("reset").addEventListener("click", function () {
    // table.setData("http://127.0.0.1:8000/adminpanal/product/view/api/", { page: 1, size: 10 });
    // Destroy current instance of the table
    table.destroy();
    // Recreate table with initial settings
    table = createTable();
});

document.getElementById('download_btn').addEventListener('click', () => {
    var file_name = document.getElementById('file_name');
    var download_type = document.getElementById('download_type');
    var flag = true;
    if (file_name.value == '') {
        $.notify({
            icon: 'fas fa-font',
            title: 'Validation Error',
            message: 'Please enter a valid file name.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }
    if (download_type.value == '') {
        $.notify({
            icon: 'fas fa-gear',
            title: 'Validation Error',
            message: 'Please choose a download type.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }

    if (flag) {
        if (download_type.value == 'csv') table.download("csv", `${file_name.value}.csv`);
        if (download_type.value == 'json') table.download("json", `${file_name.value}.json`);
        if (download_type.value == 'xlsx') table.download("xlsx", `${file_name.value}.xlsx`, { sheetName: file_name.value });
        if (download_type.value == 'pdf') {
            table.download("pdf", `${file_name.value}.pdf`, {
                orientation: "portrait", //set page orientation to portrait
                title: "Cars Data", //add title to report
            });
        }
        if (download_type.value == 'html') table.download("html", `${file_name.value}.html`, { style: true });
    }
});

//print button
document.getElementById("print_table").addEventListener("click", function () {
    // Get the selected print range from the dropdown
    var selectedRange = document.getElementById("print_range").value;
    console.log(selectedRange);
    // Update printRowRange on the table instance
    table.options.printRowRange = selectedRange;
    // Print the table using the selected printRowRange
    table.print(false, true);
});


//set locale to French
document.getElementById("lang_arabic").addEventListener("click", function () {
    table.setLocale("ar-eg");
    table.setColumns(defaultColumns());  // Reload columns to apply headerMenu
    // document.getElementById("users_table").setAttribute("dir", "rtl");
});

//set default locale
document.getElementById("lang_default").addEventListener("click", function () {
    table.setLocale("");
    table.setColumns(defaultColumns());  // Reload columns to apply headerMenu
    // document.getElementById("users_table").setAttribute("dir", "ltr");
});


function getAllCars() {
    $.ajax({
        url: "/fleetpanal/car/all/api/",
        method: "GET",
        dataType: "json",
        data: {},
        success: function (t) {
            console.log(t);
            const select = document.getElementById("cars_edit_list");
            const del_select = document.getElementById("cars_list");

            // Clear any existing options (optional)
            select.innerHTML = '<option value="" selected disabled>Choose car to edit...</option>';
            del_select.innerHTML = '';

            // Add new options
            t.forEach(car => {
                const option1 = document.createElement("option");
                option1.value = car.id;
                option1.textContent = `${car.plate_number} | ${car.car_type}`;
                option1.setAttribute('data-subtext', car.nfc_tag);
                select.appendChild(option1);

                const option2 = document.createElement("option");
                option2.value = car.id;
                option2.textContent = `${car.plate_number} | ${car.car_type}`;
                option2.setAttribute('data-subtext', car.nfc_tag);
                del_select.appendChild(option2);
            });

            // Refresh selectpicker to apply changes
            $('#cars_edit_list').selectpicker('refresh');
            $('#cars_list').selectpicker('refresh');
        },
    });
}

$(function () {
    getAllCars();
});

document.getElementById('cars_edit_list').addEventListener('change', (event) => {
    console.log(event.target.value);
    document.querySelector('#pre_e_nfc_tag i').className = 'spinner-border';
    document.querySelector('#pre_e_plate_number i').className = 'spinner-border';
    document.querySelector('#pre_e_car_type i').className = 'spinner-border';
    $.ajax({
        url: "/fleetpanal/car/single/api/",
        method: "GET",
        dataType: "json",
        data: {
            'car_id': event.target.value,
        },
        success: function (t) {
            console.log(t);
            document.getElementById('e_nfc_tag').value = t.nfc_tag;
            document.getElementById('e_nfc_tag').removeAttribute('disabled');
            document.getElementById('e_plate_number').value = t.plate_number;
            document.getElementById('e_plate_number').removeAttribute('disabled');
            document.getElementById('e_car_type').value = t.car_type;
            document.getElementById('e_car_type').removeAttribute('disabled');
            $('#e_car_type').selectpicker('refresh');
            document.querySelector('#pre_e_nfc_tag i').className = 'fas fa-qrcode';
            document.querySelector('#pre_e_plate_number i').className = 'fas fa-ruler-horizontal';
            document.querySelector('#pre_e_car_type i').className = 'fas fa-truck-moving';
        },
    });
});


document.getElementById('submitEditCar').addEventListener('click', () => {
    var cars_edit_list = document.getElementById('cars_edit_list');
    var e_nfc_tag = document.getElementById('e_nfc_tag');
    var e_plate_number = document.getElementById('e_plate_number');
    var e_car_type = document.getElementById('e_car_type');
    var flag = true;

    if (e_car_type.value == '') {
        let parentFormGroup = $('#e_car_type').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $('#e_car_type').selectpicker('setStyle', 'btn-white border-gray', 'remove');
        $('#e_car_type').selectpicker('setStyle', 'btn-danger', 'add');
        $.notify({
            icon: 'fas fa-truck-moving',
            title: 'Validation Error',
            message: 'Please enter a valid car type.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        var carTypePattern = /^[A-Za-z]+(\s[A-Za-z]+)?$/; // Matches exactly two words with a space between
        // Test the input value against the pattern
        if (!carTypePattern.test(e_car_type.value)) {
            let parentFormGroup = $('#e_car_type').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-truck-moving',
                title: 'Validation Error',
                message: 'Car type must contain only 2 characters long.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            let parentFormGroup = $('#e_car_type').closest('.form-group');
            parentFormGroup.removeClass('has-error');
            $('#e_car_type').selectpicker('setStyle', 'btn-danger', 'remove');
            $('#e_car_type').selectpicker('setStyle', 'btn-white border-gray', 'add');
        }
    }
    if (e_plate_number.value == '') {
        let parentFormGroup = $('#e_plate_number').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-ruler-horizontal',
            title: 'Validation Error',
            message: 'Please enter a valid car plate number.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        var plateNumberPattern = /^[\u0621-\u064A]{3,}\s\d{3,}$/; // Matches 3 Arabic letters followed by a space and 4 digits
        // Test the input value against the pattern
        if (!plateNumberPattern.test(e_plate_number.value)) {
            let parentFormGroup = $('#e_plate_number').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-ruler-horizontal',
                title: 'Validation Error',
                message: 'Car plate number must contain only 3 Arabic letters followed by a space and 4 digits.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            let parentFormGroup = $('#e_plate_number').closest('.form-group');
            parentFormGroup.removeClass('has-error');
        }
    }
    if (e_nfc_tag.value == '') {
        let parentFormGroup = $('#e_nfc_tag').closest('.form-group');
        parentFormGroup.addClass('has-error');
        $.notify({
            icon: 'fas fa-qrcode',
            title: 'Validation Error',
            message: 'Please enter a valid car NFC tag.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    } else {
        var nfcTagPattern = /^[A-Z0-9]{14}$/; // Matches exactly 14 characters containing uppercase letters and digits
        // Test the input value against the pattern
        if (!nfcTagPattern.test(e_nfc_tag.value)) {
            let parentFormGroup = $('#e_nfc_tag').closest('.form-group');
            parentFormGroup.addClass('has-error');
            $.notify({
                icon: 'fas fa-qrcode',
                title: 'Validation Error',
                message: 'Car NFC tag must contain only 14 characters.',
            }, {
                type: 'danger',
                placement: {
                    from: "top",
                    align: "right"
                },
                time: 1000,
            });
            flag = false;
        } else {
            let parentFormGroup = $('#e_nfc_tag').closest('.form-group');
            parentFormGroup.removeClass('has-error');
        }
    }

    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append files to FormData
        formData.append(`car_id`, cars_edit_list.value);
        formData.append(`e_nfc_tag`, e_nfc_tag.value);
        formData.append(`e_plate_number`, e_plate_number.value);
        formData.append(`e_car_type`, e_car_type.value);

        $.ajax({
            url: '/fleetpanal/car/edit/api/',
            type: 'POST',
            dataType: 'json', // Set the content type if sending JSON data
            data: formData, // Convert data to JSON string if sending JSON
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (t) {
                // console.log(t);
                if (t.status == 'exists') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Error',
                    //     message: 'Product number already exists.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Submittion Error!", "car already exists.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'car_error') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Error',
                    //     message: 'Product number already exists.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Sorry!", "Can't edit the selected car.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'No Post') {
                    // $.notify({
                    //     icon: 'fas fa-gears',
                    //     title: 'Technical Error',
                    //     message: 'You have to contact with your administrator.',
                    // }, {
                    //     type: 'danger',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Technical Error!", "You have to contact with your administrator.", {
                        icon: "error",
                        buttons: false,
                        timer: 2000
                    });
                }
                if (t.status == 'updated') {
                    // $.notify({
                    //     icon: 'fas fa-droplet',
                    //     title: 'Submittion Successfully',
                    //     message: 'The product has been submitted successfully.',
                    // }, {
                    //     type: 'success',
                    //     placement: {
                    //         from: "top",
                    //         align: "right"
                    //     },
                    //     time: 1000,
                    // });
                    swal("Thank you", "The car has been updated successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 2000
                    });
                    document.getElementById('resetEditCar').click();
                    getAllCars();
                    document.getElementById("reset").click();
                }

            },
        });
    }
});

document.getElementById('resetEditCar').addEventListener('click', () => {
    $('#cars_edit_list').selectpicker('val', '');
    document.getElementById('e_nfc_tag').value = '';
    document.getElementById('e_nfc_tag').setAttribute('disabled', 'true');
    document.getElementById('e_plate_number').value = '';
    document.getElementById('e_plate_number').setAttribute('disabled', 'true');
    document.getElementById('e_car_type').value = '';
    document.getElementById('e_car_type').setAttribute('disabled', 'true');
    $('#e_car_type').selectpicker('refresh');

    // Loop over each element and remove the 'has-error' class if it exists
    document.querySelectorAll('.form-group').forEach((formGroup) => {
        if (formGroup.classList.contains('has-error')) {
            formGroup.classList.remove('has-error');
        }
    });
    $('#e_car_type').selectpicker('setStyle', 'btn-danger', 'remove');
    $('#e_car_type').selectpicker('setStyle', 'btn-white border-gray', 'add');
});

document.getElementById('submitDeleteCar').addEventListener('click', () => {
    var cars_list = document.getElementById('cars_list');
    var flag = true;
    // Get the selected options as an array of values
    const selectedValues = Array.from(cars_list.selectedOptions).map(option => option.value);
    console.log(selectedValues);
    if (selectedValues.length == 0) {
        $.notify({
            icon: 'fas fa-trash',
            title: 'Validation Error',
            message: 'Please choose at least one car to delete.',
        }, {
            type: 'danger',
            placement: {
                from: "top",
                align: "right"
            },
            time: 1000,
        });
        flag = false;
    }
    if (flag) {
        // Create FormData object
        const formData = new FormData();
        // Append values to FormData
        // formData.append('f_st_codes', selectedValues);
        selectedValues.forEach((id, index) => {
            formData.append('cars_ids', id);
        });
        $.ajax({
            url: "/fleetpanal/car/delete/api/",
            type: 'POST',
            dataType: "json",
            processData: false,  // Don't process the data
            contentType: false,  // Don't set content type
            data: formData,
            headers: {
                'X-CSRFToken': document.getElementById('csrfToken').value,
            },
            success: function (response) {
                // console.log(t);
                // if (response.status == 'delete_exists') {
                //     var spans = ``;
                //     if (response.ids) {
                //         response.ids.forEach((id) => {
                //             console.log(id);
                //             spans += `<span class="m-1 col-1">${id}</span>`; // Adding each code inside a span with margin
                //         });
                //     } else {
                //         spans = "No Exists IDs.";
                //     }
                //     swal("Thank you", "The selected products has been deleted successfully.", {
                //         icon: "success",
                //         buttons: {
                //             confirm: {
                //                 text: "cannot delete IDs!",
                //                 className: "btn btn-success-dark",
                //             },
                //             cancel: {
                //                 visible: true,
                //                 className: "btn btn-danger",
                //             },
                //         },
                //     }).then((exists) => {
                //         if (exists) {
                //             swal({
                //                 title: "Cannot Delete Product IDs!",
                //                 content: {
                //                     element: "div",
                //                     attributes: {
                //                         innerHTML: spans,
                //                         className: "row" // Insert the concatenated HTML string
                //                     },
                //                 },
                //                 icon: "error",
                //                 buttons: {
                //                     confirm: {
                //                         className: "btn btn-danger",
                //                     },
                //                 },
                //             });
                //         } else {
                //             swal.close();
                //         }
                //     });
                // }
                // if (response.status == 'exists') {
                //     swal("Sorry!", "Can't delete the selected products, already linked with Nozzles.", {
                //         icon: "error",
                //         buttons: false,
                //         timer: 3000
                //     });
                // }
                if (response.status == 'deleted') {
                    swal("Thank you", "The selected cars has been deleted successfully.", {
                        icon: "success",
                        buttons: false,
                        timer: 3000
                    });
                }
                if (response.status == 'No_Post') {
                    swal("Sorry!", "You have to send a request.", {
                        icon: "error",
                        buttons: false,
                        timer: 3000
                    });
                }
                getAllCars();
                document.getElementById('resetDeleteCar').click();
                document.getElementById("reset").click();
            },
        });
    }
});

document.getElementById('resetDeleteCar').addEventListener('click', () => {
    $('#cars_list').selectpicker('val', '');
});