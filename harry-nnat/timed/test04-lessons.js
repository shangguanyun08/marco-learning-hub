(() => {
  const lessons = {
    1: ['Move each flap to the opposite side', [
      ['11>12', 'Watch the red flap in the example. It starts above the box and ends inside the bottom edge.'],
      ['11>12', 'The purple point starts on the left and ends inside the right edge. Its round hole moves with it.'],
      ['21>22', 'Send the small red circle flap to the bottom, the red square-hole flap to the right, and the big purple flap to the top.'],
    ], 'Look for purple across the top, the square hole on the right, and the round hole at the bottom.'],
    2: ['Slide the rectangles across the box', [
      ['11>12', 'Follow the small flap on the left. It moves to the opposite side, and its short edge stays at the same height.'],
      ['11>12', 'Follow the wide flap on the right to the left. Keep both corners of its line so the outline stays a rectangle.'],
      ['21>22', 'Do the same to both side flaps below. The top and bottom flaps also trade sides. Track each thin line to the opposite edge.'],
    ], 'The two upright lines sit at different distances from the sides. The low and high lines must both be there.'],
    3: ['Move the outside pieces and keep the star still', [
      ['11>12', 'The red star is inside already. It stays in the center while the pieces outside move across the box.'],
      ['11>12', 'The purple piece on the left goes to the right, and the one at the bottom goes to the top.'],
      ['21>22', 'Keep the blue star in the middle. The two red points on the left go inside the right edge. Move the other red pieces across as well.'],
    ], 'The two points make a wavy right edge, and the blue star stays in the center.'],
    4: ['Move the circles and their little sticks', [
      ['11>12', 'Count the 3 circles on the left. They show up on the right in the same top-to-bottom order. The 1 on the right goes to the left.'],
      ['11>12', 'Find the 2 circles under the top example. Their new spots are at the top. They keep their left-to-right order.'],
      ['21>22', 'Now move each stick with its circle. The left sticks go to the right, the right sticks go to the left, and the top and bottom sticks trade edges.'],
    ], 'Check the staggered sticks on the left and right. The circle on the short top stick moves to the bottom.'],
    5: ['Make a mirror picture', [
      ['12>13', 'Look at the top middle box. Its red corners are top left and bottom right. In the next box, each one jumps to the other side.'],
      ['22>23', 'Use the bottom middle box. Imagine a mirror standing straight up in the center. Swap left and right but keep top and bottom at the same heights.'],
      ['22>23', 'Look at one corner at a time. Match the red and blue bits within that corner, then check the big white space in the middle.'],
    ], 'The white middle stays the same size, and the red and blue parts face the mirror direction.'],
    6: ['Put each color in its own row or column', [
      ['11>12', 'The two green pieces start outside the box, one at each side. Bring them in until they meet across the middle.'],
      ['21>22', 'In the bottom picture the green pieces are still on the sides, so they make the same left-to-right bar.'],
      ['21>22', 'The light blue pieces come from the top and bottom. They go straight toward the middle and leave a little white square where the bars meet.'],
    ], 'Green runs sideways and light blue runs up and down. The middle square is white.'],
    7: ['Bring the curved edges inside', [
      ['11>12', 'The yellow triangle tips outside the first box become three yellow tips pointing into the next box.'],
      ['21>22', 'Count the curved yellow pieces around the bottom box. There is one on each of its four sides.'],
      ['21>22', 'Keep each curve at the middle of its edge. Turn it inward so the yellow hugs the outside edge of the finished square.'],
    ], 'There are four yellow curves facing the white middle, including one at the bottom.'],
    8: ['Keep the orange above the purple', [
      ['11>12', 'In the top pair, the long orange stick moves inside. It stays sideways and keeps its height.'],
      ['21>22', 'In the lower picture, the orange stick meets the left side a little higher than the purple stick meets the right side.'],
      ['21>22', 'Slide both sticks straight into the box. Keep orange just above purple, with the two bands touching and extending sideways.'],
    ], 'Orange is above purple. Look for two touching horizontal bands.'],
    9: ['Keep the diagonal white path open', [
      ['11>12', 'The green bars in the top picture move inside and stay along the top and bottom edges. The middle stays white.'],
      ['21>22', 'Follow the slant of each green triangle in the lower picture. The two slanted sides lean the same way.'],
      ['21>22', 'Bring the triangles inside at the top-left and bottom-right corners. Leave a straight white path running from lower left to upper right.'],
    ], 'Both green tips point along the same diagonal and leave one white strip between them.'],
    10: ['Slide the wide flaps in until they touch', [
      ['11>12', 'Slide the narrow blue flaps in at the top and bottom. In the example there is still white between them.'],
      ['21>22', 'The lower flaps come from the left and right. Each blue flap is about half as wide as the empty box.'],
      ['21>22', 'Move the two wide halves straight into the box. They touch in the middle and cover the whole box.'],
    ], 'The seam goes straight up and down where the two blue halves meet.'],
    11: ['Keep each shape at the height where it starts', [
      ['11>12', 'The left orange rectangle goes inside the left edge, still high up. The right rectangle goes inside the right edge, still low down.'],
      ['21>22', 'Check the two round pieces. The left one is higher and the right one is lower.'],
      ['21>22', 'Slide each circle straight into its own side without lifting it. Leave a little space above the left one and below the right one.'],
    ], 'The left circle is higher than the right circle. Both circles sit against their own sides.'],
    12: ['Stack the colored squares and little lines', [
      ['11+12>13', 'Pretend the boxes are clear sheets. Stack the top-left square and the bottom-right square in the same spots. Keep their thin lines too.'],
      ['21+22>23', 'In the next row, one more purple corner joins the first group. Find the new one at the top right.'],
      ['31+32>33', 'The bottom left box already has three purple corners. Put the purple bottom-left corner from the next box in the open spot.'],
    ], 'All four corners are purple. The middle stays white and the lines join in the same places.'],
    13: ['Stack the red paths like clear sheets', [
      ['11+12>13', 'The two short red paths in the first row both show up in the third box. Where they touch, you can follow one longer path.'],
      ['21+22>23', 'The upper-right corner path joins the stair-step path in the second row. Each little turn keeps its place.'],
      ['31+32>33', 'Put the bottom two paths over each other. Trace the lines from the left edge to the right and then from top to bottom.'],
    ], 'Both red paths stay in place and make a grid with two upright and two sideways lines.'],
    14: ['Put the two orange pictures on top of each other', [
      ['11+12>13', 'Stack the small orange dot over the big white circle. The dot stays orange and the outside orange corners stay where they were.'],
      ['21+22>23', 'The same thing happens to the tiny orange square and the picture with cut-off corners.'],
      ['31+32>33', 'The lower-left box puts orange up and down. The lower-middle box puts orange left and right. Line up their white centers.'],
    ], 'The orange goes both ways, and the round center stays white.'],
    15: ['Keep the squares in place and draw the X', [
      ['11+12>13', 'The blue plus and the upright line become one picture. Each part stays exactly where it started.'],
      ['21+22>23', 'Do the same with the circles and the pair of lines. One line goes through a circle, and the circle is still there.'],
      ['31+32>33', 'Put the big X behind the four blue squares. Check the top-right square, the middle square, the bottom square, and the one to the left.'],
    ], 'The full X is there, and every blue square stays in its own spot.'],
    16: ['Fill the same blue squares and keep the outlines', [
      ['11+12>13', 'The top-left square is only an outline. The bottom-right square is filled. Stack them and keep the difference.'],
      ['21+22>23', 'The next pair keeps one empty outline and both filled squares when you put the pictures together.'],
      ['31+32>33', 'In the last row, mark the filled squares at top right, center, and bottom right. The marks from the open squares are still just lines.'],
    ], 'Three squares are filled blue, with a filled square in the center.'],
    17: ['Cross the two pointed shapes', [
      ['11+12>13', 'Stack the two square outlines. Their edges still show in the little space where the squares cross.'],
      ['21+22>23', 'Stack the shapes that look like a V and an upside-down V. Look at the tiny diamond made by their crossing lines.'],
      ['31+32>33', 'Keep purple on the left and green on the right. Where the points cross, keep the colored pieces and the tiny crossing lines.'],
    ], 'You can see two colors meeting inside the small diamond, with purple on the left and green on the right.'],
    18: ['Fill the white spots with the other triangles', [
      ['11+12>13', 'Stack the blue and pink triangles. Together they fill two halves of the top-left little square.'],
      ['21+22>23', 'In the middle row, the pink and blue triangles cover different white spots. The two pictures fit together like puzzle pieces.'],
      ['31+32>33', 'Put the bottom pair together along their long diagonal. Check each little square for one pink triangle and one blue triangle.'],
    ], 'The four little squares make a pinwheel of pink and blue, with all the points meeting in the middle.'],
    19: ['Keep the outer wave and both little diamonds', [
      ['11+12>13', 'The large wavy line and the small ring are both in the last box. The small ring stays right in the center.'],
      ['21+22>23', 'The second row does the same thing with a diamond. The diamond sits inside the big wave and around the small ring.'],
      ['31+32>33', 'Point to each line in the bottom pair. Keep the big wavy edge, the diamond that fits inside it, and the smaller diamond and tiny marks in the center.'],
    ], 'The pointed diamonds and wavy lines are both there. The smallest marks stay inside the diamonds.'],
    20: ['Follow the tip of the pink triangle', [
      ['11+12+13', 'The top row has an upward pink point. The middle picture shows the whole triangle and the side pictures show parts of it.'],
      ['21+22+23', 'The middle row turns the point to the left. Find the whole left-pointing triangle and the two pieces that go with it.'],
      ['31+32>33', 'Look at the two lower pink halves. Their slanted edges narrow toward the bottom, so bring them together to make the whole downward-pointing triangle.'],
    ], 'The wide edge stays at the top and the pink tip points down toward the middle.'],
    21: ['Count the blue sticks and green sticks separately', [
      ['11+12+13', 'Count the upright blue sticks in the top row. You see 1, 2, then 3. Now count the sideways green sticks. You see 3, 1, then 2.'],
      ['21+22+23', 'Every row uses 1, 2, and 3 of each color. The counts start in a different spot as you go down.'],
      ['31+32>33', 'The bottom row already has 3 and 1 blue sticks, so it needs 2 blue sticks. It has 1 and 2 green sticks, so it needs 3 green sticks.'],
    ], 'There are two upright blue sticks and three sideways green sticks.'],
    22: ['Count the dots, then count their colors', [
      ['11+12+13', 'The top row has 1, 2, and 3 dots. It also uses 1, 2, and 3 different colors in that order.'],
      ['21+22+23', 'The middle row has 4, 5, and 6 dots. Count the colors again. The order of color counts is now 2, 3, then 1.'],
      ['31+32>33', 'The last row has 7 and 8 dots, so the last box needs 9. Its color-count order is 3, 1, then 2. Use pink and blue.'],
    ], 'Count 1 dot above 2 rows of 4. The nine dots use two colors, pink and blue.'],
    23: ['Find the missing number of rings', [
      ['11+12+13', 'Count the rings in the top row and notice how they line up on a slope. There are 1, 2, and 3.'],
      ['21+22+23', 'The counts in the middle row move over to 2, 3, and 1. This time the rings sit along the bottom.'],
      ['31+32>33', 'The last row starts with 3 and 1. It needs 2 rings. Put them side by side in the middle area, like the top pair in the first box.'],
    ], 'Two rings sit side by side around the middle of the box.'],
    24: ['Choose the shape, then place its two lines', [
      ['11+12+13', 'Each row uses one rectangle, one five-sided shape, and one oval. Look at the top row to find all three.'],
      ['31+32>33', 'The bottom row already has the five-sided shape and the oval. Its missing outline must be the rectangle.'],
      ['11+22>33', 'Follow the rectangles down the rows. The pink upright line is at the left in the first rectangle and at the right in the second. The last one puts the cross in the center.'],
    ], 'It is a rectangle with one line each way, and the two lines meet in the center.'],
    25: ['Put the last slant into the shape', [
      ['12+13>11', 'Put the slanted X and the straight plus together. The square in the first box shows both sets of lines.'],
      ['21+23>22', 'In the second row, the middle triangle has the lines from the boxes on both sides.'],
      ['31+32>33', 'Keep the tilted box and its line from top left to bottom right. Add the loose line that slants the other way.'],
    ], 'There is a tilted four-sided shape with an X inside it.'],
    26: ['Count the lines and check for an outline', [
      ['11+12+13', 'All three top boxes have one line each way. Two pictures have a circle around the lines. The left picture has no circle.'],
      ['21+22+23', 'The next row uses two lines each way and has square outlines. This time the middle picture has no outline.'],
      ['31+32>33', 'Use three lines each way in the bottom row. The first two pictures already have six-sided outlines. Leave the last picture without an outline.'],
    ], 'It has three upright lines and three sideways lines, without a frame around them.'],
    27: ['Take the frame off the bundle of lines', [
      ['11+12>13', 'The first row shows an empty frame, a plus, and the two pieces put together.'],
      ['21+23>22', 'The second row uses the same idea with an X. This time the picture with both pieces is in the middle.'],
      ['31+32>33', 'At the bottom the picture on the left includes a frame, a plus, and an X. The middle box shows the frame alone. Keep the lines for the missing box.'],
    ], 'There are eight little arms meeting in the middle. The frame is the piece shown separately.'],
    28: ['Track the color and the clover', [
      ['11+12+13', 'The first row has yellow, green, and orange. It also has an upright clover, an empty box, and an upside-down clover.'],
      ['21+22+23', 'The next row uses all three colors again and moves the empty box to the left.'],
      ['31+32>33', 'The last row has green and orange. Both clovers are already there, so the missing box is empty and yellow.'],
    ], 'The yellow square has no clover.'],
    29: ['Find the pieces the middle box adds', [
      ['11+13>12', 'The orange pieces on the right join the blue oval to make the middle picture.'],
      ['21+23>22', 'The yellow diamond fills the hole in the green diamond. Those two parts make the middle picture.'],
      ['31>32>33', 'Point to the pink squares already in the middle picture. The squares left over are the light blue ones. Copy those positions.'],
    ], 'Five light blue squares make a stair shape with a short leg on each end.'],
    30: ['Find the part both pictures share', [
      ['11+12>13', 'Both pictures at the top have a pink triangle. The last box keeps just that little triangle.'],
      ['21+22>23', 'In the second row, both pictures have a yellow six-sided shape, so that is the part to keep.'],
      ['31+32>33', 'Name the colors and shapes you see in both bottom boxes. The small light blue square is the one they share.'],
    ], 'It is the little light blue square all by itself.'],
    31: ['Add one more little line', [
      ['11>12>13', 'Count the short lines from the center to an edge. The first box has one. Each move to the right adds one more.'],
      ['21>22>23', 'In the second row, the final box has four arms. They make a plus that touches all four edges.'],
      ['31>32>33', 'The last row also reaches a full plus. Find the choice that keeps that plus and adds one new arm from the middle to a corner.'],
    ], 'The plus is still complete. A diagonal joins the center to the top-left corner.'],
    32: ['Read the color wheel like a map', [
      ['11+21+31', 'Match the colors along the left side to the three slices on the left of the center wheel. Their places match.'],
      ['12+22+32', 'The yellow boxes above and below the wheel match the top and bottom slices. Use the wheel to find the missing color by its spot.'],
      ['22>33', 'Point to the slice that aims down and right. It is light purple, which belongs in the lower-right square.'],
    ], 'The lower-right slice is light purple.'],
    33: ['Turn the red pieces halfway around', [
      ['21>22', 'Use the yellow pair first. The red edge moves to the other side when the picture makes a half turn.'],
      ['12>31', 'Match the jagged red shape near the top right with the one at the bottom left. The turned shape fits against different edges.'],
      ['11>32', 'Turn the top-left picture halfway around to fill the last box. The red dot moves below the curved shape, and the background is green.'],
    ], 'The small red dot sits low and the curved red piece sits above it on green.'],
    34: ['Join two halves down the middle', [
      ['11+12>13', 'The top answer keeps the left half of the first picture and the right half of the next one. You see both colors.'],
      ['21+22', 'The lower pair has the same wavy ring. Its colors trade places between the yellow and blue boxes.'],
      ['21+22>23', 'Cut both pictures down the middle. Put the yellow-background half on the left and the blue-background half on the right.'],
    ], 'The colors meet down the middle and the two halves make one wavy ring.'],
    35: ['Follow the picture that moves to the end', [
      ['11+12+13', 'Name the three top pictures by their shapes. The first has four points, the second has a sun, and the third has a zigzag.'],
      ['21+22>23', 'Along the bottom you see the sun first and the zigzag next. That leaves the four-point picture for the last place.'],
      ['11>23', 'Compare the sun in both rows. The yellow and white trade places. Trade those colors in the four-point picture too.'],
    ], 'The four-point figure has a white middle and yellow around the outside.'],
    36: ['Keep the center shape on a new background', [
      ['11>21', 'The blue circle stays the same from top to bottom. The background changes to white with small blue corners.'],
      ['12>22', 'The blue square does the same thing. Keep the square centered and change only the background.'],
      ['13>23', 'Leave the blue plus standing straight. Put it on a white box with a small blue square at each corner.'],
    ], 'A blue plus is in the center and all four blue corners are there.'],
    37: ['Watch which way the lines lean', [
      ['11>12>13', 'The green striped square leans one way, stands straight, then leans the other way. Follow the angle of the stripes.'],
      ['21>22', 'The lower circle is like a fan. Its lines meet toward the upper right, then move to the top center.'],
      ['22>23', 'Move the meeting point the same distance to the other side. The fan lines now meet near the upper left.'],
    ], 'The green circle has a fan of lines that meet near the upper-left edge.'],
    38: ['Add one colored triangle at a time', [
      ['11>12', 'Start with the pink triangle. The second box keeps pink and adds green in the opposite corner.'],
      ['12>21', 'The third box keeps those two and adds purple at the bottom left. Each colored point reaches the center.'],
      ['21>22', 'Fill the last open triangle spot at the top right. Keep the other three colors exactly where they are.'],
    ], 'Pink, purple, and green stay in place. A light blue triangle fills the top right.'],
    39: ['Give the triangle one turn to the right', [
      ['11>12', 'The first triangle points up. Turn it a quarter turn to the right. The point now faces right and pink moves to the top.'],
      ['21>22', 'Start from the lower triangle, which points down. Make the same turn. The point now faces left.'],
      ['21>22', 'Turn the two colors with the triangle. Follow the blue half around to the top and the pink half down to the bottom.'],
    ], 'The tip faces left. Blue is above pink.'],
    40: ['Change the green outline and keep the crossed lines', [
      ['11>12', 'The green circle becomes a pointy shape. The blue background and the two slanted lines stay in place.'],
      ['11+21', 'Trace both slanted lines on the circle and the square. One leans steeply down to the right and the other leans gently down to the right.'],
      ['21>22', 'Now look for a different green outline that keeps both of those slants. A triangle can keep both lines in the same direction.'],
    ], 'The triangle still has the two crossed lines that lean down to the right.'],
    41: ['Continue the rings around the same center', [
      ['whole', 'Point to the darkest green circle. The missing piece begins just down and right of its center.'],
      ['left+above', 'Follow the dark green, lighter green, and yellow rings to the gap. The pieces must keep curving away from that same center.'],
      ['gap>fit', 'Match the darkest part at the upper left. Then check that the rings get lighter toward the lower right.'],
    ], 'The dark green starts at the upper left, and the curved bands fade out toward the edges.'],
    42: ['Join the pink, purple, and blue waves', [
      ['whole', 'Read the wavy stripes from left to right. The colors repeat blue, pink, purple. They run from top to bottom.'],
      ['above+below', 'Point to where the pink and purple stripes touch the top and bottom of the hole. A little piece of blue belongs on the right.'],
      ['gap>fit', 'Trace the bend of each stripe through the hole. Check that the bends meet at both ends without a jump.'],
    ], 'The pink and purple waves join at the right heights, and the small blue part continues on the right.'],
    43: ['Connect all the red and blue lines', [
      ['above', 'Start at the top of the hole. Find the blue line close to the left side and the two red lines closer to the right. Follow them straight down.'],
      ['left+right', 'Now find the pair of red lines that run sideways. They cross the hole together. The single blue line goes below them.'],
      ['gap>fit', 'Check both directions before picking. Put the blue upright line on the left, then check the red pair. The sideways blue line must still be near the bottom.'],
    ], 'The blue upright line is on the left. Two red lines cross in each direction, and the blue sideways line is low.'],
    44: ['Follow each band around the spiral', [
      ['whole', 'The picture has bands of pink and light blue. The thin dark lines divide them into little pieces.'],
      ['above+left', 'Trace the bands up to the missing piece. Notice which band is pink and which is light blue where they touch the hole.'],
      ['gap>fit', 'Choose the piece whose bands keep curling the same way. Check the short dark lines too. They should keep the same slant.'],
    ], 'The pink and blue bands continue their curves and then open into white space.'],
    45: ['Keep the solid and broken lines in order', [
      ['whole', 'Read down the page. One line is solid, the next is broken, and then a solid line comes again.'],
      ['left+right', 'Look along the sides of the hole. The top line through it is broken, the middle line is solid, and the bottom line is broken.'],
      ['gap>fit', 'Use your finger to join each row across the gap. The broken lines must have the same gaps and sit at the same heights.'],
    ], 'The line order is broken, solid, broken.'],
    46: ['Keep the curves of the circles going', [
      ['whole', 'Follow one circle with your finger. The circles cross each other, but each line keeps making its own round path.'],
      ['left+above', 'Look just left of the hole and just above it. Find the blue curves that touch those edges. Pair each curve with its next piece.'],
      ['gap>fit', 'Check the steep curve near the small corner first. Then trace the wider curves. They must all bend up and to the right in the same smooth way.'],
    ], 'All the curves meet the marks around the gap without making sharp corners.'],
    47: ['Read the groups of dots across the row', [
      ['whole', 'Count a whole group at a time. A group of 4 looks like the corners of a square. A group of 5 has one extra dot in its center.'],
      ['left+right', 'Read the row that touches the hole from the left. It begins 5, 4, 3. It ends with a group of 3 on the right, so the same order starts again in the hole.'],
      ['gap>fit', 'Put 5 dots in the first open spot and 4 dots in the next. Check that the middle dot is in the group of 5.'],
    ], 'Five dots go on the left and four go on the right.'],
    48: ['Keep the tilted papers in their layers', [
      ['whole', 'Find the big light blue paper on top. Behind it are yellow, pink, and purple edges that peek out.'],
      ['above+below', 'Follow the long diagonal edge of the blue paper into the gap. Look below the gap to see where each little colored edge comes out.'],
      ['gap>fit', 'Keep the blue paper above the edges. Line up the thin yellow and pink strips before checking the thicker purple edge.'],
    ], 'The blue diagonal lines up and the three smaller colored edges stay in their order.'],
  };
  window.NNATTest04Guides = lessons;
})();
