<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Students</title></head>
<body>
<h1>Student List</h1>
<ul>
@foreach ($students as $student)
<li>{{ $student['name'] }} -
{{ $student['course'] }}</li>
@endforeach
</ul>
</body>
</html>