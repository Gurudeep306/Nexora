import java.util.*;

public class Main {
    public static void main(String[] args) {
        long a = new Scanner(System.in).nextLong();
        long[] notes = {2000, 500, 200, 100, 50, 20, 10, 5, 2, 1};
        long count = 0;
        for (long v : notes) {
            count += a / v;      // as many of this note as fit
            a %= v;              // what is still owed
        }
        System.out.println(count);
    }
}
