class Problem {
    String name;
    String difficulty;

    Problem(String name, String difficulty) {
        this.name = name;
        this.difficulty = difficulty;
    }

    void display() {
        System.out.println(name + " [" + difficulty + "]");
    }
}
