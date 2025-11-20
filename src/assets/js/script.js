
$(document).ready(function(){
	$('.deviceMenuClick').click(function(){
		$('.topmenu').toggle();
		$('.deviceMenuClose').show();
	});
	$('.deviceMenuClose').click(function(){
		$('.topmenu').toggle();
		$('.deviceMenuClose').hide();
	});



	const $inp = $(".pin_inputs .form-control");

		$inp.on({
		  paste(ev) { // Handle Pasting
		  
		    const clip = ev.originalEvent.clipboardData.getData('text').trim();
		    // Allow numbers only
		    if (!/\d{6}/.test(clip)) return ev.preventDefault(); // Invalid. Exit here
		    // Split string to Array or characters
		    const s = [...clip];
		    // Populate inputs. Focus last input.
		    $inp.val(i => s[i]).eq(5).focus(); 
		  },
		  input(ev) { // Handle typing
		    
		    const i = $inp.index(this);
		    if (this.value) $inp.eq(i + 1).focus();
		  },
		  keydown(ev) { // Handle Deleting
		    
		    const i = $inp.index(this);
		    if (!this.value && ev.key === "Backspace" && i) $inp.eq(i - 1).focus();
		  }
		  
		});

		$('.filterClick').click(function(){
			$('.filtersSec_left').show();
		})

		$('.closeFilter').click(function(){
			$('.filtersSec_left').hide();
		})





			
		$('.minus').click(function () {
			var $input = $(this).parent().find('input');
			var count = parseInt($input.val()) - 1;
			count = count < 0 ? 0 : count;
			$input.val(count);
			$input.change();
			return false;
		});
		$('.plus').click(function () {
			var $input = $(this).parent().find('input');
			$input.val(parseInt($input.val()) + 1);
			$input.change();
			return false;
		});
		




    // $('.searchinput_box input').click( function(e) {
    //     e.preventDefault(); 
    //     e.stopPropagation(); 
    //     $('.home-search').toggleClass('normal-search');
    // });
    // $('.home-search').click( function(e) {
    //     e.stopPropagation();
    // });
    // $('body').click( function() {
    //     $('.home-search').removeClass('normal-search');
    // });







});