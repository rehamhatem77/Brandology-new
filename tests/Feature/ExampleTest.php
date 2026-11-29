<?php

test('returns a successful response', function () {
    $this->seed();

    $this->get(route('home'))->assertOk();
});
