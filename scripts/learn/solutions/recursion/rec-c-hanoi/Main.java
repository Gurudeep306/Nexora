import java.util.*;

public class Main {
    static StringBuilder sb = new StringBuilder();

    static void hanoi(int n, char from, char via, char to) {
        if (n == 0) return;
        hanoi(n - 1, from, to, via);       // clear the way
        sb.append(from).append(' ').append(to).append('\n');
        hanoi(n - 1, via, from, to);       // bring them back on top
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        hanoi(n, 'A', 'B', 'C');
        System.out.print(((1 << n) - 1) + "\n" + sb);
    }
}
