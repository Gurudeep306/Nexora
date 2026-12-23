import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long c = sc.nextLong(), a = sc.nextLong(), b = sc.nextLong(), n = sc.nextLong();
        long resizes = 0, moves = 0;
        while (true) {
            long s = c * a / b + 1;
            if (s > n) break;
            resizes++;
            moves += s;
            c *= 2;
        }
        System.out.println(resizes + " " + c + " " + moves);
    }
}
