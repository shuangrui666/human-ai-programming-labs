function classifyPetAge(age) {
    if (age < 0) {
        throw new Error("Age cannot be negative");
    }

    if (age < 1) {
        return "幼年";
    }

    if (age < 7) {
        return "成年";
    }

    return "老年";
}

module.exports = { classifyPetAge };
